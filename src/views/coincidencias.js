import { store } from '../store.js'
import { ControladorCoincidencias } from '../controllers/ControladorCoincidencias.js'
import { seccion, tarjetaPublicacion, btn, esc, toast, foto } from '../ui.js'
import { icono, iconoCaja } from '../iconos.js'

/**
 * Ver coincidencias (práctica 1, REF 02).
 *
 * Flujo: sección → publicaciones activas → seleccionar → buscar del tipo
 * contrario por especie y zona → lista → detalle → extensión "Contactar".
 * Alternativas: 2a. sin publicaciones activas → indicarlo y proponer publicar.
 *               4a. sin coincidencias → informar y sugerir volver más tarde.
 */
export function renderCoincidencias({ pre = null, detalle = false } = {}) {
  const u = store.current()
  const ctrl = new ControladorCoincidencias()
  const estado = { seleccion: pre, errores: [] }

  function html() {
    const activas = ctrl.publicacionesActivas(u.correo)

    if (activas.length === 0) {
      // 2a: el caso termina
      return seccion(
        'Ver coincidencias',
        '',
        `<div class="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center ring-1 ring-slate-200 shadow-sm">
           ${iconoCaja('bandeja', { caja: 'bg-violet-50 text-violet-500', tam: 'h-16 w-16', iconoTam: 'h-8 w-8' })}
           <p class="mt-3 text-lg font-black text-slate-800">No tienes publicaciones activas</p>
           <p class="mt-1 text-sm text-slate-600">Para buscar coincidencias necesitas al menos una mascota perdida o encontrada publicada.</p>
           <div class="mt-5 flex justify-center gap-3">${btn('Publicar una mascota', { attrs: 'data-ir="#/publicar"' })}</div>
         </div>`,
      )
    }

    // paso 2: mostrar publicaciones activas (elegir una)
    const pubSel = estado.seleccion ? store.pub(estado.seleccion) : null

    // paso 4: buscar del tipo contrario con la misma especie y zona
    const candidatas = pubSel ? ctrl.buscar(pubSel.id) : []

    let bloqueLista = ''
    if (pubSel) {
      if (candidatas.length === 0) {
        // 4a: informar y sugerir volver a consultar más tarde
        bloqueLista = `
        <div class="mt-6 rounded-2xl bg-amber-50 p-6 text-center ring-1 ring-amber-200">
          ${iconoCaja('buscar', { caja: 'bg-amber-100 text-amber-600', tam: 'h-14 w-14', iconoTam: 'h-7 w-7' })}
          <p class="mt-2 font-black text-amber-900">No hay coincidencias por ahora</p>
          <p class="mt-1 text-sm text-amber-800">No se han encontrado mascotas del tipo contrario con ${esc(pubSel.especie)} en ${esc(pubSel.zona)}. Vuelve a consultar más tarde: te avisaremos.</p>
        </div>`
      } else {
        bloqueLista = `
        <div class="mt-6">
          <h3 class="mb-3 text-lg font-black text-slate-900">Posibles coincidencias (${candidatas.length})</h3>
          <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            ${candidatas
              .map(
                (otra) =>
                  tarjetaPublicacion(otra, {
                    acciones: btn('Ver detalle', { attrs: `data-pareja="${pubSel.id}|${otra.id}"` }),
                    dueno: nombreDe(otra.dueno),
                  }),
              )
              .join('')}
          </div>
        </div>`
      }
    }

    return seccion(
      'Ver coincidencias',
      'Selecciona una de tus publicaciones activas y buscamos mascotas del tipo contrario con la misma especie y zona.',
      `
      <div class="mb-6 rounded-2xl bg-white p-5 ring-1 ring-slate-200 shadow-sm">
        <h3 class="mb-3 text-sm font-bold uppercase tracking-wide text-slate-400">Tus publicaciones activas</h3>
        <div class="flex flex-wrap gap-3">
          ${activas
            .map(
              (p) => `
            <button data-activa="${p.id}" class="flex items-center gap-3 rounded-xl px-4 py-3 text-left transition ring-2 ${estado.seleccion === p.id ? 'bg-violet-50 ring-violet-500' : 'bg-slate-50 ring-transparent hover:ring-slate-300'}">
              ${foto(p.fotografía, { envoltura: 'h-11 w-11 shrink-0 rounded-lg', clase: 'h-11 w-11 object-cover' })}
              <span>
                <span class="block text-sm font-bold text-slate-900">${esc(p.especie)} · ${esc(p.zona)}</span>
                <span class="block text-xs text-slate-600">${p.tipo === 'perdida' ? 'Perdida' : 'Encontrada'} · ${esc(p.fecha)}</span>
              </span>
            </button>`,
            )
            .join('')}
        </div>
      </div>
      ${bloqueLista}`,
    )
  }

  function nombreDe(correo) {
    return store.usuarios.find((x) => x.correo === correo)?.nombre || correo
  }

  /** Detalle de la coincidencia seleccionada (paso 6) + botón Contactar. */
  function verDetalle(id) {
    const c = store.coincidencia(id)
    if (!c) return
    c.consultarDetalle()
    store.save()
    const { perdida, encontrada } = ctrl.combinar(c.perdidaId, c.encontradaId)
    const otra = perdida.dueno === u.correo ? encontrada : perdida
    const mía = perdida.dueno === u.correo ? perdida : encontrada
    const cont = document.createElement('div')
    cont.innerHTML = `
    <div data-modal class="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4" id="modal-detalle">
      <div class="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
        <div class="flex items-start justify-between">
          <h3 class="text-xl font-black text-slate-900">Detalle de la coincidencia</h3>
          <button data-cerrar class="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Cerrar">${icono('cerrar', 'h-5 w-5')}</button>
        </div>
        <div class="mt-4 grid grid-cols-2 gap-4">
          <a href="#/publicacion/${perdida.id}" class="block rounded-xl bg-rose-50 p-4 text-center ring-1 ring-rose-100 transition hover:ring-rose-300">
            ${foto(perdida.fotografía, { envoltura: 'mx-auto h-28 w-full rounded-lg', clase: 'h-28 w-full object-cover' })}
            <p class="mt-2 text-sm font-bold text-slate-900">Perdida</p>
            <p class="text-xs text-slate-600">${esc(perdida.especie)} · ${esc(perdida.zona)}</p>
            <p class="mt-1 line-clamp-3 text-xs text-slate-600">${esc(perdida.descripción)}</p>
          </a>
          <a href="#/publicacion/${encontrada.id}" class="block rounded-xl bg-teal-50 p-4 text-center ring-1 ring-teal-100 transition hover:ring-teal-300">
            ${foto(encontrada.fotografía, { envoltura: 'mx-auto h-28 w-full rounded-lg', clase: 'h-28 w-full object-cover' })}
            <p class="mt-2 text-sm font-bold text-slate-900">Encontrada</p>
            <p class="text-xs text-slate-600">${esc(encontrada.especie)} · ${esc(encontrada.zona)}</p>
            <p class="mt-1 line-clamp-3 text-xs text-slate-600">${esc(encontrada.descripción)}</p>
          </a>
        </div>
        <p class="mt-4 text-sm text-slate-500">La otra persona es <b>${esc(nombreDe(otra.dueno))}</b>. Tu publicación: <b>${esc(mía.especie)} · ${esc(mía.zona)}</b>.</p>
        <div class="mt-5 flex flex-wrap justify-end gap-2">
          <button data-cerrar class="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50">Cerrar</button>
          ${btn('Abrir el chat', { tipo: 'suave', attrs: `data-chat="${c.id}"` })}
          ${btn('Contactar con la otra persona', { attrs: `data-contactar="${c.id}"` })}
        </div>
      </div>
    </div>`
    document.body.appendChild(cont.firstElementChild)
    const modal = document.getElementById('modal-detalle')
    modal.querySelectorAll('[data-cerrar]').forEach((b) => b.addEventListener('click', () => modal.remove()))
    modal.querySelector('[data-chat]')?.addEventListener('click', () => {
      modal.remove()
      location.hash = `#/chat/${c.id}`
    })
    modal.querySelector('[data-contactar]')?.addEventListener('click', () => {
      modal.remove()
      location.hash = `#/contactar/${c.id}`
    })
  }

  function enganchar(root) {
    root.querySelectorAll('[data-ir]').forEach((el) =>
      el.addEventListener('click', () => (location.hash = el.dataset.ir)),
    )
    root.querySelectorAll('[data-activa]').forEach((b) =>
      b.addEventListener('click', () => {
        estado.seleccion = b.dataset.activa
        refrescar(root)
      }),
    )
    // paso 6: al elegir "Ver detalle" se crea (o reutiliza) la coincidencia
    root.querySelectorAll('[data-pareja]').forEach((b) =>
      b.addEventListener('click', () => {
        const [a, z] = b.dataset.pareja.split('|')
        const c = ctrl.seleccionar(a, z)
        if (c) verDetalle(c.id)
      }),
    )
    // enlace profundo: #/coincidencias/<pub>/detalle abre el detalle directamente
    if (detalle && !estado.__abierto && estado.seleccion) {
      estado.__abierto = true
      const c = store.coincidencias.find(
        (x) =>
          (x.perdidaId === estado.seleccion || x.encontradaId === estado.seleccion) &&
          x.estado !== 'Cerrada',
      )
      if (c) verDetalle(c.id)
    }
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

export { toast }
