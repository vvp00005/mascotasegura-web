import { store } from '../store.js'
import { altaPublicacion } from '../controllers/altaPublicacion.js'
import { seccion, aviso, toast, esc, chipTipo } from '../ui.js'
import { icono, iconoCaja } from '../iconos.js'

/**
 * Publicar mascota perdida / encontrada (práctica 1, REF 06 y REF 07).
 *
 * Flujo: elegir → formulario → datos → confirmar → validar → registrar como
 * activa → buscar coincidencias y notificar.
 * Alternativas: 5a. falta un dato obligatorio → volver al paso 3.
 *               5b. la fotografía no tiene formato válido → pedir otra.
 *
 * El formulario nunca se vacía: lo que se ha rellenado se conserva en
 * `estado.datos` y se repinta en cada refresco, tanto si la validación falla
 * como al cambiar el tipo de publicación.
 */
export function renderPublicar({ escenario = null } = {}) {
  const u = store.current()
  const estado = {
    tipo: 'perdida',
    errores: [],
    datos: { especie: '', zona: '', 'descripción': '', 'fotografía': '' },
  }

  // enlace profundo de demostración: validación fallida (alternativas 5a/5b)
  if (escenario === 'error') {
    estado.datos = {
      especie: 'Perro',
      zona: '',
      'descripción': '',
      'fotografía': 'esto no es una imagen',
    }
    estado.errores = [
      'La zona es obligatoria.',
      'La descripción es obligatoria.',
      'La fotografía no es una dirección de imagen válida.',
    ]
  }

  /** Etiqueta + input con el valor actual (el formulario no se vacía). */
  function campo(id, label, tipo, placeholder, ayuda = '') {
    const valor = esc(estado.datos[id] ?? '')
    return `
    <label class="block">
      <span class="mb-1 block text-sm font-semibold text-slate-700">${label}</span>
      <input name="${id}" type="${tipo}" value="${valor}" placeholder="${placeholder}"
        class="w-full rounded-xl border-0 bg-slate-100 px-4 py-3 text-sm text-slate-900 ring-1 ring-slate-200 transition placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-violet-600" />
      ${ayuda ? `<span class="mt-1 block text-xs text-slate-500">${ayuda}</span>` : ''}
    </label>`
  }

  /** Previsualización de la fotografía si es una imagen cargable. */
  function previsualizacion() {
    const foto = (estado.datos['fotografía'] || '').trim()
    if (!foto) return ''
    const pareceImagen =
      foto.startsWith('data:image/') || /^https?:\/\//i.test(foto) || foto.startsWith('/fotos/')
    if (!pareceImagen) return ''
    return `
    <div class="flex items-center gap-3 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
      <img src="${esc(foto)}" alt="Previsualización de la fotografía"
        class="h-16 w-20 rounded-lg object-cover ring-1 ring-slate-200"
        onerror="this.closest('div').remove()" />
      <p class="text-xs text-slate-600">Así se verá la fotografía en tu publicación.</p>
    </div>`
  }

  /** Fotos de ejemplo: un clic rellena el campo con una imagen real. */
  const FOTOS_EJEMPLO = [
    ['toby', '/fotos/toby.jpg'],
    ['nube', '/fotos/nube.jpg'],
    ['coco', '/fotos/coco.jpg'],
    ['oreo', '/fotos/oreo.jpg'],
  ]

  function html() {
    const esPerdida = estado.tipo === 'perdida'
    return seccion(
      'Publicar una mascota',
      esPerdida
        ? 'Indica especie, descripción, fotografía y zona donde se perdió para que el resto de vecinos pueda identificarla.'
        : 'Indica especie, descripción, fotografía y zona donde se encontró para que el dueño pueda localizarla rápidamente.',
      `
      <div class="mx-auto max-w-2xl">
        <div class="mb-6 grid gap-3 sm:grid-cols-2">
          <button data-tipo="perdida" class="rounded-2xl p-5 text-left transition ring-2 ${esPerdida ? 'bg-rose-50 ring-rose-500 shadow-md' : 'bg-white ring-slate-200 hover:ring-rose-300'}">
            ${iconoCaja('buscar', { caja: esPerdida ? 'bg-rose-100 text-rose-600' : 'bg-rose-50 text-rose-500', tam: 'h-11 w-11', iconoTam: 'h-6 w-6' })}
            <p class="mt-3 font-black text-slate-800">Publicar mascota perdida</p>
            <p class="text-sm text-slate-600">Soy propietario y busco a mi mascota.</p>
          </button>
          <button data-tipo="encontrada" class="rounded-2xl p-5 text-left transition ring-2 ${!esPerdida ? 'bg-teal-50 ring-teal-500 shadow-md' : 'bg-white ring-slate-200 hover:ring-teal-300'}">
            ${iconoCaja('verificar', { caja: !esPerdida ? 'bg-teal-100 text-teal-600' : 'bg-teal-50 text-teal-500', tam: 'h-11 w-11', iconoTam: 'h-6 w-6' })}
            <p class="mt-3 font-black text-slate-800">Publicar mascota encontrada</p>
            <p class="text-sm text-slate-600">He encontrado una mascota y busco a su dueño.</p>
          </button>
        </div>
        ${aviso(estado.errores)}
        <form id="form-publicar" class="mt-4 space-y-4 rounded-2xl bg-white p-6 ring-1 ring-slate-200 shadow-sm">
          <div class="grid gap-4 sm:grid-cols-2">
            ${campo('especie', 'Especie', 'text', 'Perro, Gato, Ave…', 'Obligatorio.')}
            ${campo('zona', 'Zona', 'text', 'Centro', 'Obligatorio. Barrio o dirección aproximada.')}
          </div>
          ${campo('descripción', 'Descripción', 'text', 'Toby, labrador marrón, collar azul…', 'Obligatorio. Señales para reconocerla.')}
          ${campo(
            'fotografía',
            'Fotografía',
            'text',
            'https://ejemplo.com/foto.jpg',
            'Obligatorio. Dirección de una imagen: empieza por <code class="rounded bg-slate-100 px-1">https://</code> o <code class="rounded bg-slate-100 px-1">/fotos/</code>. No hace falta que termine en .jpg.',
          )}
          <div>
            <span class="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">¿No tienes URL? Usa una foto de ejemplo</span>
            <div class="flex flex-wrap gap-2">
              ${FOTOS_EJEMPLO.map(
                ([nombre, ruta]) => `
                <button type="button" data-foto="${ruta}" class="group flex items-center gap-2 rounded-full bg-slate-100 py-1 pl-1 pr-3 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 transition hover:bg-white hover:ring-violet-300">
                  <img src="${ruta}" alt="" class="h-7 w-7 rounded-full object-cover" />
                  ${nombre}
                </button>`,
              ).join('')}
            </div>
          </div>
          ${previsualizacion()}
          <button type="submit" class="w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:from-violet-500 hover:to-indigo-500">
            Confirmar publicación
          </button>
          <p class="text-center text-xs text-slate-500">Si algo falla, tus datos se quedan aquí para corregirlos.</p>
        </form>
      </div>`,
    )
  }

  function enganchar(root) {
    root.querySelectorAll('[data-tipo]').forEach((b) =>
      b.addEventListener('click', () => {
        estado.tipo = b.dataset.tipo
        estado.errores = []
        refrescar(root)
      }),
    )
    // fotos de ejemplo: rellenan el campo de la fotografía
    root.querySelectorAll('[data-foto]').forEach((b) =>
      b.addEventListener('click', () => {
        estado.datos['fotografía'] = b.dataset.foto
        estado.errores = estado.errores.filter((e) => !e.startsWith('La fotografía'))
        refrescar(root)
      }),
    )
    root.querySelector('#form-publicar')?.addEventListener('submit', (e) => {
      e.preventDefault()
      // lo rellenado se guarda antes de validar: así no se pierde nada
      estado.datos = Object.fromEntries(new FormData(e.target).entries())
      const r = altaPublicacion(estado.datos, estado.tipo, u.correo)
      if (!r.ok) {
        estado.errores = r.errores // 5a/5b: se vuelve al paso 3 con el error y los datos
        refrescar(root)
        toast('Revisa los campos marcados: no se ha perdido lo que habías escrito.', 'error')
        return
      }
      const n = r.coincidencias.length
      toast(
        n > 0
          ? `¡Publicada! Se han encontrado ${n} coincidencia(s) y se ha avisado a los propietarios.`
          : 'Publicada como activa. Buscaremos coincidencias cuando aparezcan.',
        'ok',
      )
      location.hash = '#/'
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

export { chipTipo, esc }
