import { store } from '../store.js'
import { tarjetaPublicacion, seccion, esc, btn, foto } from '../ui.js'
import { icono, iconoCaja } from '../iconos.js'

/**
 * Página principal: publicaciones de otros usuarios y, si tenemos publicaciones
 * activas, las coincidencias encontradas al inicio.
 */
export function renderInicio() {
  const u = store.current()
  const cuerpo = u ? conSesion(u) : sinSesion()
  window.__vistaActual = (root) => {
    root.querySelectorAll('[data-ir]').forEach((el) =>
      el.addEventListener('click', () => (location.hash = el.dataset.ir)),
    )
  }
  return cuerpo
}

function sinSesion() {
  const feed = store.publicaciones
    .filter((p) => !p.eliminada && p.estado !== 'Caducada')
    .sort((a, b) => b.fecha.localeCompare(a.fecha))

  return seccion(
    'Encuentra a tu mascota con la ayuda de tus vecinos',
    'Publica, descubre coincidencias por especie y zona y organiza la devolución. Inicia sesión para ver tus coincidencias al principio.',
    `
    <div class="mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-violet-600 via-indigo-600 to-teal-500 shadow-lg">
      <div class="flex flex-col gap-6 p-8 text-white sm:flex-row sm:items-center">
        <div class="min-w-0 flex-1">
          <h2 class="flex items-center gap-3 text-2xl font-black">
            <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/15 ring-1 ring-white/30">${icono('huella', 'h-6 w-6')}</span>
            La rapidez lo es todo
          </h2>
          <p class="mt-3 max-w-xl text-white/90">Cuanto antes se difunda la información entre los vecinos, antes vuelve a casa tu mascota.</p>
          <div class="mt-5 flex gap-3">
            <a href="#/registro" class="rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-violet-700 shadow-sm transition hover:bg-violet-50">Crear cuenta</a>
            <a href="#/entrar" class="rounded-xl px-5 py-2.5 text-sm font-bold text-white ring-2 ring-white/60 transition hover:bg-white/10">Ya tengo cuenta</a>
          </div>
        </div>
        <img src="/fotos/toby.jpg" alt="Perro labrador esperando en casa"
          class="h-44 w-full shrink-0 rounded-2xl object-cover ring-4 ring-white/40 sm:w-64" />
      </div>
    </div>
    <h2 class="mb-4 text-xl font-black text-slate-900">Publicaciones recientes</h2>
    <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">${feed.map((p) => tarjetaPublicacion(p)).join('')}</div>`,
  )
}

function conSesion(u) {
  const publicaciones = store.publicaciones.filter((p) => !p.eliminada)
  const mias = publicaciones.filter((p) => p.dueno === u.correo)
  const activas = mias.filter((p) => p.estado === 'Activa' || p.estado === 'Con coincidencia')
  const otras = publicaciones
    .filter((p) => p.dueno !== u.correo && p.estado !== 'Caducada')
    .sort((a, b) => b.fecha.localeCompare(a.fecha))

  // ── Coincidencias encontradas con nuestras publicaciones activas ──
  const misCoincidencias = store.coincidencias.filter((c) => {
    if (c.estado === 'Cerrada') return false
    const perdida = store.pub(c.perdidaId)
    const encontrada = store.pub(c.encontradaId)
    if (!perdida || !encontrada) return false
    return [perdida, encontrada].some(
      (p) => p.dueno === u.correo && (p.estado === 'Activa' || p.estado === 'Con coincidencia'),
    )
  })

  const bloqueCoincidencias =
    activas.length > 0
      ? `
    <section class="mb-10">
      <div class="mb-4 flex items-center gap-2">
        <h2 class="flex items-center gap-2 text-xl font-black text-slate-900">
          ${iconoCaja('chispa', { caja: 'bg-violet-100 text-violet-600', tam: 'h-9 w-9' })}
          Tus coincidencias
        </h2>
        <span class="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-bold text-violet-700">${misCoincidencias.length}</span>
      </div>
      <p class="mb-4 text-sm text-slate-500">Encontradas a partir de tus ${activas.length} publicación(es) activa(s) por especie y zona.</p>
      ${
        misCoincidencias.length === 0
          ? `<div class="rounded-2xl bg-white p-6 text-center ring-1 ring-slate-200">
               <p class="font-semibold text-slate-600">Todavía no hay coincidencias con tus publicaciones.</p>
               <p class="mt-1 text-sm text-slate-400">Te avisaremos en cuanto alguien publique una mascota del tipo contrario con tu especie y zona.</p>
             </div>`
          : `<div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">${misCoincidencias.map((c) => tarjetaCoincidencia(c, u)).join('')}</div>`
      }
    </section>`
      : ''

  return seccion(
    `Hola de nuevo, ${esc(u.nombre)}`,
    'Lo primero: las coincidencias detectadas con tus publicaciones. Después, lo que publican tus vecinos.',
    `
    ${bloqueCoincidencias}
    <section>
      <h2 class="mb-4 text-xl font-black text-slate-900">Publicaciones de otros usuarios</h2>
      <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        ${
          otras.length === 0
            ? '<p class="text-slate-400">No hay publicaciones de otros usuarios.</p>'
            : otras.map((p) => tarjetaPublicacion(p)).join('')
        }
      </div>
    </section>`,
  )
}

function tarjetaCoincidencia(c, u) {
  const perdida = store.pub(c.perdidaId)
  const encontrada = store.pub(c.encontradaId)
  if (!perdida || !encontrada) return ''
  const mia = perdida.dueno === u.correo ? perdida : encontrada
  const otra = perdida.dueno === u.correo ? encontrada : perdida
  const duenoOtro = store.usuarios.find((x) => x.correo === otra.dueno)?.nombre || 'otro usuario'
  return `
  <article class="overflow-hidden rounded-2xl bg-gradient-to-br from-violet-50 to-indigo-50 ring-2 ring-violet-200 shadow-sm">
    <div class="flex items-center justify-between bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-white">
      <span class="text-xs font-bold uppercase tracking-wide">Coincidencia</span>
      <span class="rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-bold">${esc(c.estado)}</span>
    </div>
    <div class="space-y-3 p-4">
      <div class="flex items-center gap-3">
        ${foto(otra.fotografía, { envoltura: 'h-14 w-14 shrink-0 rounded-xl ring-1 ring-slate-200', clase: 'h-14 w-14 object-cover' })}
        <div class="min-w-0">
          <p class="truncate text-sm font-bold text-slate-800">${esc(otra.especie)} · ${esc(otra.zona)}</p>
          <p class="truncate text-xs text-slate-500">${otra.tipo === 'perdida' ? 'Perdida' : 'Encontrada'} por ${esc(duenoOtro)}</p>
        </div>
      </div>
      <p class="line-clamp-2 text-sm text-slate-500">${esc(otra.descripción)}</p>
      <p class="text-xs text-slate-400">Coincide con tu "${esc(mia.especie)} · ${esc(mia.zona)}" (${esc(mia.tipo)})</p>
      <div class="flex gap-2">
        ${btn('Ver y contactar', { attrs: `data-ir="#/coincidencias"` })}
        ${btn('Notificaciones', { tipo: 'suave', attrs: `data-ir="#/notificaciones"` })}
      </div>
    </div>
  </article>`
}
