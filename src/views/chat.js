import { store } from '../store.js'
import { ControladorChat } from '../controllers/ControladorChat.js'
import { btn, btnEnlace, esc, toast, chipEstado, foto } from '../ui.js'
import { icono, iconoCaja } from '../iconos.js'
import { avisar, desconectarTelegram, estadoTelegram, pedirConexion } from '../api.js'

/** Mini chat: una lista de conversaciones a la izquierda y el hilo a la derecha. */
const hora = (f) => {
  const d = new Date(f)
  return isNaN(d) ? '' : d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
}
const diaCorto = (f) => {
  const d = new Date(f)
  return isNaN(d) ? '' : d.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' })
}
const diaLargo = (f) => {
  const d = new Date(f)
  return isNaN(d) ? '' : d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })
}
const mismoDia = (a, b) => new Date(a).toDateString() === new Date(b).toDateString()
const esHoy = (f) => mismoDia(f, new Date())

/**
 * Vista del mini chat.
 *
 * Rutas: `#/chat` (lista) y `#/chat/<clave>`. La clave puede ser una
 * coincidencia (c1), una publicación (p3 → se abre el hilo al enviar) o una
 * conversación ya creada (h1), de modo que se puede enlazar desde el detalle
 * de la coincidencia, desde la ficha de una publicación o desde "Contactar".
 *
 * Alternativas: 4a. mensaje vacío → se avisa y no se envía.
 *               5a. hilo cerrado/publicación inactiva → se informa y no se escribe.
 */
export function renderChat(clave = null) {
  const u = store.current()
  const ctrl = new ControladorChat()
  const estado = { clave }

  // al entrar en el hilo, los mensajes recibidos pasan a leídos
  if (clave) ctrl.marcarLeidos(clave, u.correo)

  function entradas() {
    const lista = ctrl.hilos(u.correo)
    const h = estado.clave ? ctrl.hilo(estado.clave, u.correo) : null
    // un hilo recién abierto desde una ficha todavía no aparece en la lista
    if (h && !lista.some((x) => x.clave === h.clave)) lista.unshift(ctrl.resumen(h, u.correo))
    return { lista, h }
  }

  function marco(cuerpo) {
    return `
    <div class="mx-auto max-w-6xl px-4 py-8">
      <header class="mb-6">
        <h1 class="text-3xl font-black tracking-tight text-slate-900">Mensajes</h1>
        <p class="mt-1 text-slate-500">Mini chat para hablar con la otra persona cuando aparece una coincidencia o cuando contactas desde su publicación.</p>
      </header>
      ${cuerpo}
    </div>`
  }

  function html() {
    const { lista, h } = entradas()

    if (estado.clave && !h) {
      return marco(`
        <div class="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center ring-1 ring-slate-200 shadow-sm">
          ${iconoCaja('alerta', { caja: 'bg-rose-50 text-rose-500', tam: 'h-14 w-14', iconoTam: 'h-7 w-7' })}
          <p class="mt-3 text-lg font-black text-slate-800">Conversación no encontrada</p>
          <p class="mt-1 text-sm text-slate-600">Puede que se haya cerrado, que no participes en ella o que todavía no haya nadie escrito.</p>
          <div class="mt-5 flex flex-wrap justify-center gap-3">
            ${btn('Ver mis conversaciones', { attrs: 'data-ir="#/chat"' })}
            ${btn('Inicio', { tipo: 'suave', attrs: 'data-ir="#/"' })}
          </div>
        </div>`)
    }

    if (lista.length === 0 && !h) {
      return marco(`
        <div class="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center ring-1 ring-slate-200 shadow-sm">
          ${iconoCaja('chat', { caja: 'bg-violet-50 text-violet-500', tam: 'h-16 w-16', iconoTam: 'h-8 w-8' })}
          <p class="mt-3 text-lg font-black text-slate-800">Todavía no tienes conversaciones</p>
          <p class="mt-1 text-sm text-slate-600">Cuando contactes desde una coincidencia o desde la ficha de una mascota, el hilo aparecerá aquí para que podáis poneros de acuerdo.</p>
          <div class="mt-5 flex flex-wrap justify-center gap-3">
            ${btn('Ver coincidencias', { attrs: 'data-ir="#/coincidencias"' })}
            ${btn('Inicio', { tipo: 'suave', attrs: 'data-ir="#/"' })}
          </div>
        </div>
        <div id="tg-tarjeta" class="mx-auto mt-4 max-w-xl"></div>`)
    }

    return marco(`
      <div class="grid gap-5 lg:grid-cols-[19rem_minmax(0,1fr)]">
        <aside class="h-fit rounded-2xl bg-white p-3 ring-1 ring-slate-200 shadow-sm">
          <h2 class="flex items-center justify-between px-2 pb-2 pt-1 text-xs font-bold uppercase tracking-wide text-slate-400">
            <span>Conversaciones</span>
            <span>${lista.length}</span>
          </h2>
          <div id="chat-lista" class="space-y-1">${lista.map(item).join('')}</div>
          <div id="tg-tarjeta" class="mt-3 border-t border-slate-200 pt-3"></div>
        </aside>

        <section class="flex h-[34rem] flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 shadow-sm">
          ${h ? cabecera(h) : ''}
          <div id="chat-hilos" class="min-h-0 flex-1 space-y-3 overflow-y-auto bg-slate-50/70 p-4">
            ${h ? burbujas(h) : placeholder('Elige una conversación', 'Toca un hilo de la izquierda o ábrelo desde el detalle de una coincidencia.')}
          </div>
          ${h ? (h.activo ? composer() : cerrado(h)) : ''}
        </section>
      </div>`)
  }

  function item(x) {
    const activo = x.clave === estado.clave
    const fotoPub = x.publicacion ? foto(x.publicacion.fotografía, { envoltura: 'h-11 w-11 shrink-0 rounded-full ring-1 ring-slate-200', clase: 'h-11 w-11 object-cover' }) : ''
    const cuando = x.total ? (esHoy(x.fecha) ? hora(x.fecha) : diaCorto(x.fecha)) : ''
    return `
    <button type="button" data-hilo="${esc(x.clave)}" class="w-full rounded-xl p-3 text-left transition ring-2 ${activo ? 'bg-violet-50 ring-violet-500' : 'ring-transparent hover:bg-slate-50'}">
      <span class="flex items-start gap-3">
        ${fotoPub}
        <span class="min-w-0 flex-1">
          <span class="flex items-baseline justify-between gap-2">
            <span class="truncate text-sm font-bold text-slate-900">${esc(x.otra.nombre)}</span>
            <span class="shrink-0 text-[11px] text-slate-400">${esc(cuando)}</span>
          </span>
          <span class="mt-1 flex items-center gap-2">
            <span class="min-w-0 flex-1 truncate text-xs text-slate-500">${esc(x.preview)}</span>
            ${x.noLeidos ? `<span class="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">${x.noLeidos}</span>` : ''}
          </span>
          <span class="mt-1 block truncate text-[11px] font-semibold text-violet-600">
            ${x.publicacion ? `${esc(x.publicacion.especie)} · ${esc(x.publicacion.zona)}` : ''} · ${x.tipo === 'coincidencia' ? 'coincidencia' : 'contacto directo'}
          </span>
        </span>
      </span>
    </button>`
  }

  function cabecera(h) {
    const origen = h.tipo === 'coincidencia' ? 'Coincidencia' : 'Contacto directo'
    return `
    <header class="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3">
      ${foto(h.publicacion.fotografía, { envoltura: 'h-10 w-10 shrink-0 rounded-full ring-1 ring-slate-200', clase: 'h-10 w-10 object-cover' })}
      <div class="min-w-0 flex-1">
        <p class="truncate text-sm font-black text-slate-900">${esc(h.otra.nombre)}</p>
        <p class="truncate text-xs text-slate-500">
          ${origen} · ${h.publicacion.tipo === 'perdida' ? 'Mascota perdida' : 'Mascota encontrada'} · ${esc(h.publicacion.especie)} · ${esc(h.publicacion.zona)}
        </p>
      </div>
      ${h.coincidencia ? chipEstado(h.coincidencia.estado) : chipEstado(h.publicacion.estado)}
      ${btnEnlace('Ver ficha', `#/publicacion/${h.publicacion.id}`)}
    </header>`
  }

  function burbujas(h) {
    if (h.mensajes.length === 0) {
      return placeholder(
        'Aún no hay mensajes',
        h.tipo === 'coincidencia'
          ? 'Escribe el primero para poneros de acuerdo sobre la devolución de la mascota.'
          : 'Escribe el primero para contarle a la otra persona lo que sabes.',
      )
    }

    let diaPrevio = ''
    return h.mensajes
      .map((m, i) => {
        const anterior = h.mensajes[i - 1]
        const dia = diaLargo(m.fecha)
        const salto = dia !== diaPrevio ? `<div class="pt-3 text-center"><span class="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-slate-400 ring-1 ring-slate-200">${esc(dia)}</span></div>` : ''
        diaPrevio = dia
        const soyYo = m.de === u.correo
        const pegado = !!anterior && anterior.de === m.de && !salto
        const meta = [!soyYo && !pegado ? h.otra.nombre : '', hora(m.fecha), soyYo && m.leido ? 'leído' : ''].filter(Boolean).join(' · ')
        return `
        ${salto}
        <div class="flex ${soyYo ? 'justify-end' : 'justify-start'}">
          <div class="max-w-[85%] sm:max-w-[75%]">
            <div class="whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 text-sm leading-snug ${soyYo ? 'rounded-br-md bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-sm' : 'rounded-bl-md bg-white text-slate-800 ring-1 ring-slate-200'}">${esc(m.texto)}</div>
            <p class="mt-1 px-1 text-[11px] text-slate-400 ${soyYo ? 'text-right' : ''}">${esc(meta)}</p>
          </div>
        </div>`
      })
      .join('')
  }

  function composer() {
    return `
    <form id="chat-form" class="flex items-end gap-2 border-t border-slate-200 bg-white p-3">
      <label class="sr-only" for="chat-texto">Mensaje</label>
      <textarea id="chat-texto" name="mensaje" rows="1" placeholder="Escribe un mensaje…"
        class="max-h-32 min-h-11 flex-1 resize-none rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-900 ring-1 ring-slate-200 transition placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-violet-600"></textarea>
      <button type="submit" aria-label="Enviar mensaje" title="Enviar"
        class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-sm transition hover:from-violet-500 hover:to-indigo-500">
        ${icono('enviar', 'h-5 w-5')}
      </button>
    </form>`
  }

  function cerrado(h) {
    return `
    <div class="border-t border-slate-200 bg-amber-50 px-4 py-3 text-center text-xs font-semibold text-amber-800">
      <span class="inline-flex items-center gap-2">${icono('alerta', 'h-4 w-4')} ${esc(h.motivo || 'La conversación está cerrada: no se puede escribir.')}</span>
    </div>`
  }

  function placeholder(titulo, texto) {
    return `
    <div class="grid h-full place-items-center px-6 text-center">
      <div>
        ${iconoCaja('chat', { caja: 'bg-white text-violet-500 ring-1 ring-slate-200', tam: 'h-14 w-14', iconoTam: 'h-7 w-7' })}
        <p class="mt-3 text-sm font-black text-slate-700">${esc(titulo)}</p>
        <p class="mt-1 text-xs text-slate-500">${esc(texto)}</p>
      </div>
    </div>`
  }

  function bajarAlFinal(root) {
    const caja = root.querySelector('#chat-hilos')
    if (caja) caja.scrollTop = caja.scrollHeight
  }

  /** El contador de la barra superior se recalcula al leer. */
  function refrescarBadge() {
    const badge = document.querySelector('a[href="#/chat"] [data-badge]')
    if (!badge) return
    const n = store.noLeidosChat(u.correo)
    if (n > 0) badge.textContent = n
    else badge.remove()
  }

  function refrescarLista(root) {
    const cont = root.querySelector('#chat-lista')
    if (!cont) return
    cont.innerHTML = entradas().lista.map(item).join('')
    engancharLista(root)
    refrescarBadge()
  }

  /* ── vinculación con el bot de Telegram (aviso de nuevo contacto) ── */

  const estadoTg = { fase: 'inicio', enlace: '', codigo: '', error: '' }

  function tarjetaTg(est) {
    const base = 'px-2'
    if (est.conectado) {
      return `
      <div class="rounded-xl bg-emerald-50 p-3 ring-1 ring-emerald-200">
        <p class="flex items-center gap-2 text-xs font-black text-emerald-800">${icono('circuloOk', 'h-4 w-4')} Avisos por Telegram activos</p>
        <p class="mt-1 text-[11px] leading-snug text-emerald-700">Te avisaremos en Telegram cuando alguien te contacte por primera vez.</p>
        <button type="button" data-tg="off" class="mt-2 text-[11px] font-semibold text-emerald-800 underline">Desconectar</button>
      </div>`
    }
    if (estadoTg.fase === 'cargando') {
      return `<p class="${base} py-1 text-[11px] text-slate-400">Comprobando Telegram…</p>`
    }
    if (estadoTg.fase === 'pendiente') {
      return `
      <div class="rounded-xl bg-indigo-50 p-3 ring-1 ring-indigo-200">
        <p class="text-xs font-black text-indigo-900">Paso 2: conecta el bot</p>
        <p class="mt-1 text-[11px] leading-snug text-indigo-700">Pulsa «Start» en Telegram con este código: <b>${esc(estadoTg.codigo)}</b></p>
        <div class="mt-2 flex flex-wrap gap-2">
          <a href="${esc(estadoTg.enlace)}" target="_blank" rel="noopener" class="rounded-lg bg-indigo-600 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-indigo-500">Abrir Telegram</a>
          <button type="button" data-tg="revisar" class="rounded-lg bg-white px-3 py-1.5 text-[11px] font-bold text-indigo-700 ring-1 ring-indigo-300 transition hover:bg-indigo-100">Ya lo he hecho</button>
        </div>
      </div>`
    }
    if (estadoTg.fase === 'error') {
      return `
      <div class="rounded-xl bg-rose-50 p-3 ring-1 ring-rose-200">
        <p class="text-xs font-black text-rose-800">No se pudo conectar</p>
        <p class="mt-1 text-[11px] leading-snug text-rose-700">${esc(estadoTg.error || 'Inténtalo de nuevo en unos segundos.')}</p>
        <button type="button" data-tg="on" class="mt-2 text-[11px] font-semibold text-rose-800 underline">Reintentar</button>
      </div>`
    }
    if (!est.disponible) {
      return `<p class="${base} py-1 text-[11px] leading-snug text-slate-400">Los avisos por Telegram no están disponibles ahora mismo.</p>`
    }
    return `
    <div class="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
      <p class="flex items-center gap-2 text-xs font-black text-slate-700">${icono('chat', 'h-4 w-4')} Avisos por Telegram</p>
      <p class="mt-1 text-[11px] leading-snug text-slate-500">Conecta tu cuenta y te avisaremos cuando alguien te contacte.</p>
      <button type="button" data-tg="on" class="mt-2 text-[11px] font-bold text-violet-700 underline">Conectar con Telegram</button>
    </div>`
  }

  /** Pinta la tarjeta de vinculación y engancha sus botones. */
  function pintarTelegram(root) {
    const caja = root.querySelector('#tg-tarjeta')
    if (!caja) return
    estadoTelegram(u.correo).then((est) => {
      if (!caja.isConnected) return // la vista cambió mientras esperábamos
      if (est.conectado) estadoTg.fase = 'conectado'
      caja.innerHTML = tarjetaTg(est)
      engancharTg(root, caja, est)
    })
  }

  function engancharTg(root, caja, est) {
    caja.querySelectorAll('[data-tg]').forEach((b) =>
      b.addEventListener('click', async () => {
        const accion = b.dataset.tg
        if (accion === 'off') {
          await desconectarTelegram(u.correo)
          estadoTg.fase = 'inicio'
          toast('Cuenta de Telegram desconectada.', 'info')
          pintarTelegram(root)
          return
        }
        if (accion === 'revisar') {
          const despues = await estadoTelegram(u.correo)
          if (despues.conectado) {
            estadoTg.fase = 'conectado'
            toast('¡Cuenta conectada! Ya recibirás los avisos.', 'ok')
          } else {
            toast('Todavía no se ha vinculado: pulsa «Start» en Telegram.', 'info')
          }
          pintarTelegram(root)
          return
        }
        // accion === 'on'
        estadoTg.fase = 'cargando'
        estadoTg.error = ''
        caja.innerHTML = tarjetaTg(est)
        const r = await pedirConexion(u.correo)
        if (r.enlace) {
          estadoTg.fase = 'pendiente'
          estadoTg.enlace = r.enlace
          estadoTg.codigo = r.codigo || ''
        } else {
          estadoTg.fase = 'error'
          estadoTg.error = r.error || 'sin respuesta del servidor'
        }
        pintarTelegram(root)
      }),
    )
  }

  function refrescarMensajes(root) {
    const h = estado.clave ? ctrl.hilo(estado.clave, u.correo) : null
    const caja = root.querySelector('#chat-hilos')
    if (caja && h) caja.innerHTML = burbujas(h)
    bajarAlFinal(root)
  }

  function enviar(root) {
    const caja = root.querySelector('#chat-texto')
    if (!caja) return
    try {
      const previo = estado.clave ? ctrl.hilo(estado.clave, u.correo) : null
      // sólo el primer mensaje de un hilo avisa a la otra persona (evita repetir)
      const primerContacto = !!previo && previo.mensajes.length === 0 && previo.otra.correo !== u.correo
      const destinoAviso = primerContacto
        ? { para: previo.otra.correo, asunto: `${previo.publicacion.especie} · ${previo.publicacion.zona}` }
        : null
      const texto = caja.value

      const nuevaClave = ctrl.enviar(estado.clave, u.correo, texto)
      caja.value = ''
      caja.style.height = ''
      if (nuevaClave !== estado.clave) {
        // el hilo directo acaba de nacer: la URL queda con su id definitivo
        estado.clave = nuevaClave
        history.replaceState(null, '', `#/chat/${nuevaClave}`)
      }
      refrescarMensajes(root)
      refrescarLista(root)
      caja.focus()

      // aviso por Telegram (mejora esfuerzo: si falla, no se rompe nada)
      if (destinoAviso) {
        avisar({
          ...destinoAviso,
          de: u.nombre,
          texto,
          destino: `#/chat/${nuevaClave}`,
        }).then((r) => {
          if (r.enviado) toast(`Aviso enviado a ${destinoAviso.para} por Telegram.`, 'info')
        })
      }
    } catch (err) {
      toast(err.message, 'error')
    }
  }

  function engancharLista(root) {
    root.querySelectorAll('[data-hilo]').forEach((b) =>
      b.addEventListener('click', () => (location.hash = `#/chat/${b.dataset.hilo}`)),
    )
  }

  function enganchar(root) {
    root.querySelectorAll('[data-ir]').forEach((el) =>
      el.addEventListener('click', () => (location.hash = el.dataset.ir)),
    )
    engancharLista(root)

    const form = root.querySelector('#chat-form')
    form?.addEventListener('submit', (e) => {
      e.preventDefault()
      enviar(root)
    })
    const caja = root.querySelector('#chat-texto')
    caja?.addEventListener('keydown', (e) => {
      // Enter envía; Shift+Enter salta de línea
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        enviar(root)
      }
    })
    caja?.addEventListener('input', () => {
      caja.style.height = 'auto'
      caja.style.height = `${Math.min(caja.scrollHeight, 128)}px`
    })

    refrescarBadge()
    pintarTelegram(root)
    bajarAlFinal(root)
  }

  window.__vistaActual = (root) => enganchar(root)
  return html()
}
