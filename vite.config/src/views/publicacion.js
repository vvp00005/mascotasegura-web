import { store } from '../store.js'
import { seccion, btnEnlace, esc, chipEstado, chipTipo, foto, tarjetaPublicacion } from '../ui.js'
import { icono, iconoCaja } from '../iconos.js'

/**
 * Ficha de una publicación (`Publicación.detalle`).
 *
 * Muestra toda la información de la mascota publicada y sirve de punto de
 * entrada para contactar con su propietario, marcarla como recuperada si es
 * nuestra o ver la coincidencia asociada.
 *
 * Ruta: #/publicacion/<id>  (accesible también sin sesión, como el resto del
 * feed público).
 */
export function renderPublicacion(id) {
  const u = store.current()
  const p = store.pub(id)

  if (!p || p.eliminada) {
    return seccion(
      'Ficha de la publicación',
      '',
      `<div class="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center ring-1 ring-slate-200 shadow-sm">
         ${iconoCaja('alerta', { caja: 'bg-rose-50 text-rose-500', tam: 'h-14 w-14', iconoTam: 'h-7 w-7' })}
         <p class="mt-3 text-lg font-black text-slate-800">Publicación no encontrada</p>
         <p class="mt-1 text-sm text-slate-600">Puede que haya sido eliminada o que el enlace no sea correcto.</p>
         <div class="mt-5 flex justify-center">${btnEnlace('Volver al inicio', '#/')}</div>
       </div>`,
    )
  }

  const dueno = store.usuarios.find((x) => x.correo === p.dueno)
  const nombreDueno = dueno?.nombre || p.dueno
  const esMia = u?.correo === p.dueno
  const activa = p.estado === 'Activa' || p.estado === 'Con coincidencia'

  // coincidencia abierta en la que participa esta publicación y yo
  const coincidencia = store.coincidencias.find(
    (c) =>
      c.estado !== 'Cerrada' &&
      (c.perdidaId === p.id || c.encontradaId === p.id) &&
      [store.pub(c.perdidaId), store.pub(c.encontradaId)].some((x) => x && x.dueno === u?.correo),
  )
  const miPub = coincidencia
    ? [store.pub(coincidencia.perdidaId), store.pub(coincidencia.encontradaId)].find((x) => x?.dueno === u?.correo)
    : null

  // otras publicaciones relacionadas (mismo dueño, especie o zona)
  const relacionadas = store.publicaciones
    .filter(
      (x) =>
        x.id !== p.id &&
        !x.eliminada &&
        x.estado !== 'Caducada' &&
        (x.dueno === p.dueno || x.especie === p.especie || x.zona === p.zona),
    )
    .sort((a, b) => (a.dueno === p.dueno ? -1 : 0) - (b.dueno === p.dueno ? -1 : 0))
    .slice(0, 3)

  const acciones = []
  if (!esMia) {
    if (u && activa) {
      acciones.push(btnEnlace(`Contactar con ${esc(nombreDueno)}`, `#/contactar/${p.id}`))
      acciones.push(btnEnlace('Abrir el chat', `#/chat/${p.id}`))
    } else if (!u) {
      acciones.push(btnEnlace('Inicia sesión para contactar', '#/entrar'))
    } else {
      acciones.push(
        `<span class="rounded-xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-500 ring-1 ring-slate-200">No se puede contactar: la publicación ya no está activa.</span>`,
      )
    }
  } else {
    acciones.push(`<span class="rounded-xl bg-violet-50 px-4 py-2 text-sm font-bold text-violet-700 ring-1 ring-violet-200">Es tu publicación</span>`)
    if (activa) acciones.push(btnEnlace('Ver coincidencias', '#/coincidencias'))
    if (p.tipo === 'perdida' && activa) {
      acciones.push(btnEnlace('Marcar como recuperada', `#/historial/recuperar/${p.id}`, { tipo: 'exito' }))
    }
  }
  if (coincidencia && miPub) {
    acciones.push(btnEnlace('Ver la coincidencia', `#/coincidencias/${miPub.id}/detalle`, { tipo: 'suave' }))
  }

  return seccion(
    `${esc(p.especie)} · ${esc(p.zona)}`,
    `${p.tipo === 'perdida' ? 'Mascota perdida' : 'Mascota encontrada'} publicada el ${esc(p.fecha)}.`,
    `
    <div class="mx-auto max-w-5xl">
      <a href="#/" class="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-violet-700">
        ${icono('avanzar', 'h-4 w-4 -rotate-180')} Volver al inicio
      </a>

      <div class="grid gap-6 md:grid-cols-2">
        <div class="overflow-hidden rounded-2xl bg-slate-100 ring-1 ring-slate-200 shadow-sm">
          ${foto(p.fotografía, { envoltura: 'aspect-[4/3] w-full', clase: 'h-full w-full object-cover' })}
        </div>

        <div class="rounded-2xl bg-white p-6 ring-1 ring-slate-200 shadow-sm">
          <div class="flex flex-wrap items-center gap-2">${chipTipo(p.tipo)} ${chipEstado(p.estado)}</div>
          <h2 class="mt-3 text-2xl font-black tracking-tight text-slate-900">${esc(p.especie)} · ${esc(p.zona)}</h2>
          <p class="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
            ${icono('reloj', 'h-4 w-4')} Publicada el ${esc(p.fecha)}
            <span class="text-slate-300">·</span>
            ${icono('chispa', 'h-4 w-4')} ${p.numCoincidencias} coincidencia(s)
          </p>

          <p class="mt-4 text-sm leading-relaxed text-slate-700">${esc(p.descripción)}</p>

          <div class="mt-5 flex items-center gap-3 rounded-xl bg-slate-50 p-4 ring-1 ring-slate-100">
            <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white">
              ${icono('usuario', 'h-5 w-5')}
            </span>
            <div class="min-w-0">
              <p class="truncate text-sm font-bold text-slate-900">${esMia ? 'Publicada por ti' : `Publicada por ${esc(nombreDueno)}`}</p>
              <p class="truncate text-xs text-slate-600">${esc(p.dueno)}${dueno?.zonaHabitual ? ` · vive en ${esc(dueno.zonaHabitual)}` : ''}</p>
            </div>
          </div>

          <div class="mt-5 flex flex-wrap gap-2">${acciones.join('')}</div>
        </div>
      </div>

      ${
        relacionadas.length > 0
          ? `<section class="mt-10">
              <h3 class="mb-4 text-lg font-black text-slate-900">También te puede interesar</h3>
              <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                ${relacionadas.map((x) => tarjetaPublicacion(x, { dueno: store.usuarios.find((y) => y.correo === x.dueno)?.nombre })).join('')}
              </div>
            </section>`
          : ''
      }
    </div>`,
  )
}
