import { ControladorRegistro } from '../controllers/ControladorRegistro.js'
import { seccion, aviso, esc } from '../ui.js'

/**
 * Registro / inicio de sesión — caso de uso "Registrarse" (práctica 1).
 * Flujo: formulario → datos → confirmar → validar → crear cuenta.
 * Alternativas 5a/5b: se muestran como lista de errores y se vuelve al formulario.
 */
export function renderRegistro({ modo = 'registro', escenario = null } = {}) {
  const ctrl = new ControladorRegistro()
  const estado = { esRegistro: modo !== 'entrar', errores: [], datos: { nombre: '', correo: '', contraseña: '', zonaHabitual: '' } }

  // enlace profundo de demostración: muestra la validación fallida (alternativas 5a/5b)
  if (escenario === 'error') {
    estado.datos = { nombre: '', correo: 'no-es-un-correo', contraseña: '12', zonaHabitual: '' }
    estado.errores = ctrl.validarDatos({ correo: 'no-es-un-correo', contraseña: '12' })
    estado.errores.push('Ese correo ya está registrado: prueba con otro.')
  }

  function campo(id, label, tipo, placeholder) {
    return `
    <label class="block">
      <span class="mb-1 block text-sm font-semibold text-slate-700">${label}</span>
      <input name="${id}" type="${tipo}" value="${esc(estado.datos[id] ?? '')}" placeholder="${placeholder}"
        class="w-full rounded-xl border-0 bg-slate-100 px-4 py-3 text-sm text-slate-900 ring-1 ring-slate-200 transition placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-violet-600" />
    </label>`
  }

  function html() {
    const { esRegistro, errores } = estado
    return seccion(
      esRegistro ? 'Crea tu cuenta' : 'Inicia sesión',
      esRegistro
        ? 'Regístrate para publicar mascotas, recibir notificaciones y contactar con tus vecinos.'
        : 'Accede a tu cuenta para ver tus coincidencias.',
      `
      <div class="mx-auto max-w-md">
        <div class="mb-5 flex rounded-2xl bg-slate-100 p-1 text-sm font-bold">
          <button data-modo="registro" class="flex-1 rounded-xl px-4 py-2.5 transition ${esRegistro ? 'bg-white text-violet-700 shadow-sm' : 'text-slate-500'}">Registrarse</button>
          <button data-modo="entrar" class="flex-1 rounded-xl px-4 py-2.5 transition ${!esRegistro ? 'bg-white text-violet-700 shadow-sm' : 'text-slate-500'}">Entrar</button>
        </div>
        ${aviso(errores)}
        <form id="form-acceso" class="mt-4 space-y-4 rounded-2xl bg-white p-6 ring-1 ring-slate-200 shadow-sm">
          ${esRegistro ? campo('nombre', 'Nombre', 'text', 'Valeria') : ''}
          ${campo('correo', 'Correo electrónico', 'email', 'valeria@ujaen.es')}
          ${campo('contraseña', 'Contraseña', 'password', '••••••••')}
          ${esRegistro ? campo('zonaHabitual', 'Zona habitual', 'text', 'Centro') : ''}
          <button type="submit" class="w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:from-violet-500 hover:to-indigo-500">
            ${esRegistro ? 'Confirmar registro' : 'Entrar'}
          </button>
          ${
            esRegistro
              ? '<p class="text-center text-xs text-slate-400">¿Ya tienes cuenta? Pulsa <b>Entrar</b> arriba.</p>'
              : `<p class="text-center text-xs text-slate-400">¿Aún no tienes cuenta? Pulsa <b>Registrarse</b> arriba.</p>
                 <p class="rounded-lg bg-indigo-50 px-3 py-2 text-center text-xs text-indigo-600">Demo: <b>valeria@ujaen.es</b> / <b>demo1234</b></p>`
          }
        </form>
      </div>`,
    )
  }

  function enganchar(root) {
    root.querySelectorAll('[data-modo]').forEach((b) =>
      b.addEventListener('click', () => {
        estado.esRegistro = b.dataset.modo === 'registro'
        estado.errores = []
        refrescar(root)
      }),
    )
    root.querySelector('#form-acceso')?.addEventListener('submit', (e) => {
      e.preventDefault()
      // lo rellenado se conserva: si la validación falla no hay que repetirlo
      estado.datos = Object.fromEntries(new FormData(e.target).entries())
      const r = estado.esRegistro
        ? ctrl.registrar(estado.datos)
        : ctrl.iniciarSesion(estado.datos.correo, estado.datos.contraseña)
      if (!r.ok) {
        estado.errores = r.errores
        refrescar(root)
        return
      }
      location.hash = '#/'
    })
  }

  /** Repinta solo la parte de la vista, manteniendo la barra de navegación. */
  function refrescar(root) {
    const cont = document.createElement('div')
    cont.innerHTML = html()
    root.querySelector('.max-w-6xl.px-4.py-8')?.replaceWith(cont.firstElementChild)
    enganchar(root)
  }

  window.__vistaActual = (root) => enganchar(root)
  return html()
}
