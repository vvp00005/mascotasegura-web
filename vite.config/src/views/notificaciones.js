import { store } from '../store.js'
import { ControladorNotificacion } from '../controllers/ControladorNotificacion.js'
import { seccion, btn, btnEnlace, esc, toast, chipEstado } from '../ui.js'
import { icono, iconoCaja } from '../iconos.js'

/**
 * Panel de notificaciones — apoyo al caso "Recibir notificación de coincidencia"
 * (REF 03): el usuario las recibe, accede a una y consulta la coincidencia.
 * Alternativa 5a: si no se abren, permanecen sin leer.
 */
export function renderNotificaciones() {
  const u = store.current()
  const ctrl = new ControladorNotificacion()
  const lista = ctrl.avisar(u.correo)

  function html() {
    if (lista.length === 0) {
      return seccion(
        'Notificaciones',
        'Aquí aparecerán los avisos de posibles coincidencias con tus publicaciones.',
        `<div class="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center ring-1 ring-slate-200 shadow-sm">
           ${iconoCaja('campana', { caja: 'bg-violet-50 text-violet-500', tam: 'h-16 w-16', iconoTam: 'h-8 w-8' })}
           <p class="mt-3 text-lg font-black text-slate-800">No tienes notificaciones</p>
           <p class="mt-1 text-sm text-slate-600">Publica una mascota y te avisaremos en cuanto aparezca una coincidencia.</p>
         </div>`,
      )
    }

    return seccion(
      'Notificaciones',
      'Toca una notificación para abrirla: pasa a "Leída" y te lleva a la coincidencia.',
      `<ul class="mx-auto max-w-2xl space-y-3">
        ${lista
          .map((n) => {
            const pub = store.pub(n.publicacionId)
            return `
            <li class="flex items-start gap-4 rounded-2xl p-4 ring-1 shadow-sm transition ${n.estado === 'Enviada' ? 'bg-violet-50 ring-violet-200' : 'bg-white ring-slate-200'}">
              <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white">${icono('campana', 'h-5 w-5')}</span>
              <div class="min-w-0 flex-1">
                <p class="text-sm font-bold text-slate-900">${esc(n.resumen)}</p>
                <p class="mt-1 text-xs text-slate-600">${esc(pub?.fecha || '')} · ${n.estado === 'Leída' ? 'leída' : n.estado === 'Enviada' ? 'sin leer' : 'pendiente de envío'}</p>
              </div>
              <div class="flex shrink-0 flex-col items-end gap-2">
                ${chipEstado(n.estado)}
                <div class="flex flex-wrap justify-end gap-2">
                  ${n.estado !== 'Leída' ? btn('Abrir', { attrs: `data-abrir="${n.id}"` }) : ''}
                  ${
                    n.tipo === 'mensaje'
                      ? btnEnlace('Ir al chat', `#/chat/${n.publicacionId}`)
                      : n.estado === 'Leída'
                        ? btn('Ver coincidencia', { tipo: 'suave', attrs: `data-ver="${n.id}"` })
                        : ''
                  }
                </div>
              </div>
            </li>`
          })
          .join('')}
      </ul>`,
    )
  }

  function enganchar(root) {
    root.querySelectorAll('[data-abrir]').forEach((b) =>
      b.addEventListener('click', () => {
        const n = ctrl.abrir(b.dataset.abrir) // paso 5: acceder → Leída
        toast('Notificación abierta.', 'info')
        // un mensaje directo se responde en el mini chat
        if (n?.tipo === 'mensaje') {
          location.hash = `#/chat/${n.publicacionId}`
          return
        }
        const c = ctrl.consultarCoincidencia(n.id)
        if (c) location.hash = '#/coincidencias'
        else refrescar(root)
      }),
    )
    root.querySelectorAll('[data-ver]').forEach((b) =>
      b.addEventListener('click', () => {
        const c = ctrl.consultarCoincidencia(b.dataset.ver)
        location.hash = c ? '#/coincidencias' : '#/'
      }),
    )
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
