import { store } from '../store.js'
import { ControladorHistorial } from '../controllers/ControladorHistorial.js'
import { ControladorRecuperada } from '../controllers/ControladorRecuperada.js'
import { seccion, tarjetaPublicacion, btn, esc, toast } from '../ui.js'
import { iconoCaja } from '../iconos.js'

/**
 * Historial de publicaciones (REF 05) + Marcar mascota como recuperada (REF 08).
 *
 * Historial: acceder → recuperar todas → mostrar tipo/fecha/estado → seleccionar
 *   → detalle. Alternativa 2a: sin publicaciones → mensaje y termina.
 * Recuperada: seleccionar la perdida → elegir "Marcar como recuperada" → pedir
 *   confirmación → confirmar → cambiar estado → dejar de notificar.
 * Alternativa 5a: cancelar → se mantiene activa.
 */
export function renderHistorial({ confirmar = null } = {}) {
  const u = store.current()
  const ctrlH = new ControladorHistorial()
  const ctrlR = new ControladorRecuperada()
  const estado = { pendiente: confirmar } // publicación que pide confirmación

  function html() {
    const publicaciones = ctrlH.verHistorial(u.correo)

    if (publicaciones.length === 0) {
      // 2a: el caso termina
      return seccion(
        'Historial de publicaciones',
        '',
        `<div class="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center ring-1 ring-slate-200 shadow-sm">
           ${iconoCaja('carpeta', { caja: 'bg-violet-50 text-violet-500', tam: 'h-16 w-16', iconoTam: 'h-8 w-8' })}
           <p class="mt-3 text-lg font-black text-slate-800">Aún no tienes publicaciones</p>
           <p class="mt-1 text-sm text-slate-600">Cuando publiques una mascota aparecerá aquí con su tipo, fecha y estado.</p>
           <div class="mt-5 flex justify-center">${btn('Publicar una mascota', { attrs: 'data-ir="#/publicar"' })}</div>
         </div>`,
      )
    }

    return seccion(
      'Historial de publicaciones',
      'Todas tus publicaciones con su tipo, fecha y estado. Desde aquí puedes marcar una mascota perdida como recuperada.',
      `
      <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        ${publicaciones
          .map((p) => {
            const esRecuperable = p.tipo === 'perdida' && (p.estado === 'Activa' || p.estado === 'Con coincidencia')
            const acciones = esRecuperable
              ? btn('Marcar como recuperada', { tipo: 'exito', attrs: `data-recuperar="${p.id}"` })
              : ''
            return tarjetaPublicacion(p, { acciones })
          })
          .join('')}
      </div>
      ${estado.pendiente ? dialogoConfirmacion(store.pub(estado.pendiente)) : ''}`,
    )
  }

  /** Paso 4: el sistema pide confirmación (alternativa 5a: cancelar). */
  function dialogoConfirmacion(p) {
    if (!p) return ''
    return `
    <div class="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4">
      <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        ${iconoCaja('interrogacion', { caja: 'bg-amber-100 text-amber-600', tam: 'h-12 w-12', iconoTam: 'h-6 w-6' })}
        <h3 class="mt-3 text-xl font-black text-slate-900">¿Marcar como recuperada?</h3>
        <p class="mt-2 text-sm text-slate-600">
          La publicación de <b>${esc(p.especie)} · ${esc(p.zona)}</b> pasará al estado <b>Recuperada</b>:
          dejará de generar coincidencias y notificaciones.
        </p>
        <div class="mt-5 flex justify-end gap-2">
          <button data-no class="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-50">Cancelar</button>
          <button data-si class="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-500">Sí, confirmar</button>
        </div>
      </div>
    </div>`
  }

  function enganchar(root) {
    root.querySelectorAll('[data-ir]').forEach((el) =>
      el.addEventListener('click', () => (location.hash = el.dataset.ir)),
    )
    root.querySelectorAll('[data-recuperar]').forEach((b) =>
      b.addEventListener('click', () => {
        estado.pendiente = b.dataset.recuperar // paso 4: pedir confirmación
        refrescar(root)
      }),
    )
    root.querySelector('[data-no]')?.addEventListener('click', () => {
      // 5a: se mantiene la publicación activa y el caso termina
      estado.pendiente = null
      toast('Cancelado: la publicación sigue activa.', 'info')
      refrescar(root)
    })
    root.querySelector('[data-si]')?.addEventListener('click', () => {
      try {
        const r = ctrlR.recuperar(estado.pendiente, ctrlR.responder(true))
        if (r.ok) {
          estado.pendiente = null
          toast('Mascota marcada como recuperada. Se han cerrado sus coincidencias.', 'ok')
          refrescar(root)
        }
      } catch (err) {
        estado.pendiente = null
        toast(err.message, 'error')
        refrescar(root)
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
