/** Utilidades de interfaz compartidas por todas las vistas. */
import { icono } from './iconos.js'

/**
 * Muestra la fotografía real de una publicación.
 *
 * Si no hay foto (o la dirección no se puede cargar) se ve un icono de
 * respaldo, de modo que nunca queda un hueco ni un emoji.
 *
 * @param {string} fuente  ruta (/fotos/x.jpg), dataURL o URL http(s)
 * @param {object} op      envoltura: clases del contenedor
 *                         clase:    clases de la imagen
 *                         respaldo: nombre del icono de fondo
 */
export function foto(fuente, { envoltura = 'h-full w-full', clase = 'h-full w-full object-cover', respaldo = 'fotografia' } = {}) {
  const f = String(fuente || '').trim()
  const esImagen =
    f.startsWith('data:') ||
    /^https?:\/\//i.test(f) ||
    f.startsWith('/fotos/') ||
    /\.(png|jpe?g|gif|webp|svg)(\?|#|$)/i.test(f)

  const fondo = `<span class="grid place-items-center bg-gradient-to-br from-violet-100 via-indigo-50 to-teal-50 text-violet-400">${icono(respaldo, 'h-7 w-7')}</span>`
  if (!esImagen) return `<span class="relative block overflow-hidden ${envoltura}">${fondo}</span>`

  return `
  <span class="relative block overflow-hidden ${envoltura}">
    ${fondo}
    <img src="${esc(f)}" alt="Fotografía de la mascota" class="absolute inset-0 ${clase}" onerror="this.remove()" />
  </span>`
}

export function toast(mensaje, tipo = 'ok') {
  const cont = document.getElementById('toasts')
  const colores = {
    ok: 'bg-emerald-500',
    error: 'bg-rose-500',
    info: 'bg-indigo-500',
  }
  const div = document.createElement('div')
  div.className = `pointer-events-auto animate-fade-up rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg ${colores[tipo] || colores.info}`
  div.textContent = mensaje
  cont.appendChild(div)
  setTimeout(() => div.remove(), 3800)
}

export function esc(s) {
  return String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

/** Chip de estado con el color asociado a cada máquina de estados. */
export function chipEstado(estado) {
  const map = {
    Activa: 'bg-emerald-100 text-emerald-700 ring-emerald-200',
    'Con coincidencia': 'bg-violet-100 text-violet-700 ring-violet-200',
    Recuperada: 'bg-sky-100 text-sky-700 ring-sky-200',
    Caducada: 'bg-slate-100 text-slate-600 ring-slate-200',
    Propuesta: 'bg-amber-100 text-amber-700 ring-amber-200',
    Consultada: 'bg-indigo-100 text-indigo-700 ring-indigo-200',
    Contactada: 'bg-violet-100 text-violet-700 ring-violet-200',
    Cerrada: 'bg-slate-100 text-slate-600 ring-slate-200',
    Pendiente: 'bg-amber-100 text-amber-700 ring-amber-200',
    Enviada: 'bg-indigo-100 text-indigo-700 ring-indigo-200',
    'Leída': 'bg-emerald-100 text-emerald-700 ring-emerald-200',
  }
  const cls = map[estado] || 'bg-slate-100 text-slate-600 ring-slate-200'
  return `<span class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${cls}">${esc(estado)}</span>`
}

export function chipTipo(tipo) {
  return tipo === 'perdida'
    ? '<span class="inline-flex items-center rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">Mascota perdida</span>'
    : '<span class="inline-flex items-center rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-semibold text-teal-700 ring-1 ring-teal-200">Mascota encontrada</span>'
}

/** Tarjeta de publicación usada en el inicio, coincidencias e historial. */
export function tarjetaPublicacion(p, { acciones = '', dueno = null } = {}) {
  const enlace = `#/publicacion/${p.id}`
  return `
  <article class="group overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
    <a href="${enlace}" class="block h-40 bg-slate-100" title="Ver la ficha de la publicación">${foto(p.fotografía)}</a>
    <div class="space-y-3 p-4">
      <div class="flex flex-wrap items-center gap-2">${chipTipo(p.tipo)} ${chipEstado(p.estado)}</div>
      <div>
        <a href="${enlace}" class="text-base font-bold text-slate-900 hover:text-violet-700 hover:underline">${esc(p.especie)} · ${esc(p.zona)}</a>
        <p class="mt-1 line-clamp-2 text-sm text-slate-600">${esc(p.descripción)}</p>
      </div>
      <div class="flex items-center justify-between text-xs text-slate-500">
        <span>${esc(p.fecha)}</span>
        ${dueno ? `<span class="font-medium text-slate-600">${esc(dueno)}</span>` : ''}
      </div>
      <div class="flex flex-wrap gap-2 pt-1">${btnEnlace('Ver ficha', enlace)}${acciones}</div>
    </div>
  </article>`
}

export function btn(contenido, { tipo = 'primario', attrs = '' } = {}) {
  return `<button ${attrs} class="rounded-xl px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${clasesBtn(tipo)}">${contenido}</button>`
}

/** Mismo estilo que btn() pero en forma de enlace (navegación hash). */
export function btnEnlace(contenido, href, { tipo = 'suave' } = {}) {
  return `<a href="${href}" class="inline-block rounded-xl px-4 py-2 text-sm font-semibold transition ${clasesBtn(tipo)}">${contenido}</a>`
}

function clasesBtn(tipo) {
  const estilos = {
    primario:
      'bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-500 hover:to-indigo-500 shadow-sm',
    suave: 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50',
    peligro: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100',
    exito: 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-sm',
  }
  return estilos[tipo] || estilos.primario
}

/** Formulario de error/línea de estado reutilizable. */
export function aviso(errores) {
  if (!errores || errores.length === 0) return ''
  return `<div class="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 ring-1 ring-rose-200">
    <p class="mb-1 font-bold">Revisa el formulario:</p>
    <ul class="list-inside list-disc space-y-0.5">${errores.map((e) => `<li>${esc(e)}</li>`).join('')}</ul>
  </div>`
}

/** Sección con título para las páginas. */
export function seccion(titulo, subtitulo, cuerpo) {
  return `
  <div class="mx-auto max-w-6xl px-4 py-8">
    <header class="mb-6">
      <h1 class="text-3xl font-black tracking-tight text-slate-900">${titulo}</h1>
      ${subtitulo ? `<p class="mt-1 text-slate-500">${subtitulo}</p>` : ''}
    </header>
    ${cuerpo}
  </div>`
}
