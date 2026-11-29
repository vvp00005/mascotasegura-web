import { store } from '../store.js'
import { ControladorCoincidencias } from '../controllers/ControladorCoincidencias.js'
import { seccion, btn, esc, toast, chipEstado, foto } from '../ui.js'
import { iconoCaja } from '../iconos.js'
import { avisar } from '../api.js'

/**
 * Contactar con la otra persona (práctica 1, REF 04).
 *
 * Flujo: elegir contactar → formulario → escribir → enviar → entregar → confirmar.
 * Alternativas: 3a. cancelar → no se envía nada y el caso termina.
 *               4a. mensaje vacío → se indica y se vuelve a escribir.
 *               5a. la publicación de la otra persona ya no está activa → informar.
 *
 * El origen puede ser una coincidencia (#/contactar/<coincidencia>) o una
 * publicación cualquiera (#/contactar/<publicacion>), de modo que también se
 * puede escribir al propietario desde la ficha de su publicación.
 */
export function renderContactar(id, escenario = null) {
  const u = store.current()
  const ctrl = new ControladorCoincidencias()
  const f = ctrl.contactar(id, u.correo)
  const estado = { errores: [], confirmado: escenario === 'enviado' }

  if (!f) {
    return seccion('Contactar', '', '<p class="text-slate-500">Publicación o coincidencia no encontrada.</p>')
  }

  const otra = f.publicacion
  const otraNombre = store.usuarios.find((x) => x.correo === otra.dueno)?.nombre || 'la otra persona'
  const esCoincidencia = f.origen === 'coincidencia'
  const activa = esCoincidencia ? f.coincidencia.estaActiva(store) : otra.estado === 'Activa' || otra.estado === 'Con coincidencia'
  const estadoChip = esCoincidencia ? f.coincidencia.estado : otra.estado

  function html() {
    if (estado.confirmado) {
      // paso 6: el sistema confirma el envío
      return seccion(
        'Contactar con la otra persona',
        '',
        `<div class="mx-auto max-w-xl rounded-2xl bg-emerald-50 p-8 text-center ring-1 ring-emerald-200 shadow-sm">
           ${iconoCaja('circuloOk', { caja: 'bg-emerald-100 text-emerald-600', tam: 'h-16 w-16', iconoTam: 'h-8 w-8' })}
           <p class="mt-3 text-lg font-black text-emerald-900">Mensaje entregado a ${esc(otraNombre)}</p>
           <p class="mt-1 text-sm text-emerald-800">${
             esCoincidencia
               ? 'El sistema ha confirmado el envío. Cuando responda, lo verás en tu hilo de mensajes.'
               : 'El sistema ha confirmado el envío. Lo verá en su panel de notificaciones y podréis seguir hablando en el mini chat.'
           }</p>
           <div class="mt-5 flex flex-wrap justify-center gap-3">
             ${btn('Abrir el chat', { attrs: `data-ir="#/chat/${id}"` })}
             ${btn('Volver a coincidencias', { attrs: 'data-ir="#/coincidencias"' })}
             ${btn('Inicio', { tipo: 'suave', attrs: 'data-ir="#/"' })}
           </div>
         </div>`,
      )
    }

    return seccion(
      `Contactar con ${esc(otraNombre)}`,
      'Escribe el mensaje para organizar la devolución de la mascota.',
      `
      <div class="mx-auto max-w-xl">
        ${
          !activa
            ? `<div class="mb-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-rose-200">
                 No se puede contactar: la publicación de la otra persona ya no está activa. El caso termina.
               </div>`
            : ''
        }
        <div class="mb-4 flex items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200 shadow-sm">
          ${foto(otra.fotografía, { envoltura: 'h-14 w-14 shrink-0 rounded-xl ring-1 ring-slate-200', clase: 'h-14 w-14 object-cover' })}
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-bold text-slate-900">${esc(otra.especie)} · ${esc(otra.zona)}</p>
            <p class="truncate text-xs text-slate-600">${otra.tipo === 'perdida' ? 'Mascota perdida' : 'Mascota encontrada'} · ${esCoincidencia ? 'coincidencia ' : 'estado '}${esc(estadoChip)}</p>
          </div>
          <span class="ml-auto">${chipEstado(estadoChip)}</span>
        </div>
        <form id="form-contacto" class="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-slate-200 shadow-sm">
          <label class="block">
            <span class="mb-1 block text-sm font-semibold text-slate-700">Mensaje</span>
            <textarea name="mensaje" rows="4" placeholder="¡Hola! Creo que he encontrado a tu mascota. ¿Hablamos para devolvérla?" ${activa ? '' : 'disabled'}
              class="w-full rounded-xl border-0 bg-slate-100 px-4 py-3 text-sm text-slate-900 ring-1 ring-slate-200 transition placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-violet-600"></textarea>
          </label>
          <div class="flex justify-end gap-2">
            <button type="button" data-cancelar class="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-50">Cancelar</button>
            <button type="submit" ${activa ? '' : 'disabled'} class="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2 text-sm font-bold text-white shadow-sm transition hover:from-violet-500 hover:to-indigo-500">Enviar mensaje</button>
          </div>
        </form>
      </div>`,
    )
  }

  function enganchar(root) {
    root.querySelectorAll('[data-ir]').forEach((el) =>
      el.addEventListener('click', () => (location.hash = el.dataset.ir)),
    )
    // 3a. cancelar: no se envía nada y el caso termina
    root.querySelector('[data-cancelar]')?.addEventListener('click', () => {
      toast('Envío cancelado: no se ha enviado nada.', 'info')
      location.hash = '#/coincidencias'
    })
    root.querySelector('#form-contacto')?.addEventListener('submit', (e) => {
      e.preventDefault()
      const texto = new FormData(e.target).get('mensaje')
      try {
        ctrl.enviar(id, u.correo, texto) // lanza error en 4a y 5a
        estado.confirmado = true
        store.save()
        refrescar(root)
        // aviso por Telegram a la persona contactada (nunca bloquea el envío)
        avisar({
          para: otra.dueno,
          de: u.nombre,
          asunto: `${otra.especie} · ${otra.zona}`,
          texto,
          destino: `#/chat/${id}`,
        }).then((r) => {
          // se avisa de por qué puede no llegar el mensaje por Telegram
          if (r.motivo === 'no_vinculado') {
            toast('Mensaje enviado. Esa persona aún no ha conectado Telegram, así que verá el aviso al entrar en la web.', 'info')
          }
        })
      } catch (err) {
        // 4a / 5a: se indica el motivo y se vuelve al paso 3
        estado.errores = [err.message]
        const aviso = root.querySelector('.max-w-xl > .rounded-xl.bg-rose-50')
        if (aviso) aviso.textContent = err.message
        else {
          const div = document.createElement('div')
          div.className = 'mb-4 rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-rose-200'
          div.textContent = err.message
          root.querySelector('#form-contacto')?.prepend(div)
        }
        toast(err.message, 'error')
      }
    })
  }

  function refrescar(root) {
    const cont = document.createElement('div')
    cont.innerHTML = html()
    root.querySelector('.max-w-6xl.px-4.py-8')?.replaceWith(cont.firstElementChild)
    enganchar(root)
  }

  window.__vistaActual = (root) => enganchar(root)
  return html()
}
