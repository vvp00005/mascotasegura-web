import { Usuario } from '../model/Usuario.js'
import { store } from '../store.js'

/**
 * ControladorRegistro — caso de uso "Registrarse" (historia de caso, práctica 1).
 *
 * Flujo básico: solicitar → formulario → datos → confirmar → validar → crear cuenta.
 * Alternativas: 5a. dato obligatorio ausente o formato incorrecto → volver al paso 3.
 *               5b. el correo ya está registrado → informar y volver al paso 3.
 */
export class ControladorRegistro {
  /**
   * @param {{nombre:string, correo:string, contraseña:string, zonaHabitual:string}} datos
   * @returns {{ok:boolean, errores:string[]}}
   */
  registrar(datos) {
    const errores = this.validarDatos(datos)
    if (errores.length > 0) return { ok: false, errores }

    if (this.existeCorreo(datos.correo)) {
      return { ok: false, errores: ['Ese correo ya está registrado: prueba con otro.'] }
    }

    const usuario = new Usuario({
      id: store.next('u'),
      nombre: datos.nombre.trim(),
      correo: datos.correo.trim().toLowerCase(),
      contraseña: datos.contraseña,
      zonaHabitual: datos.zonaHabitual.trim(),
    })
    store.usuarios.push(usuario)
    store.sesion = usuario.correo
    store.save()
    return { ok: true, errores: [], usuario }
  }

  /** 5a. validación de datos obligatorios y formato. */
  validarDatos(datos) {
    const errores = []
    if (!datos.nombre || !datos.nombre.trim()) errores.push('El nombre es obligatorio.')
    if (!datos.correo || !datos.correo.trim()) {
      errores.push('El correo es obligatorio.')
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo.trim())) {
      errores.push('El formato del correo no es correcto.')
    }
    if (!datos.contraseña || datos.contraseña.length < 4) {
      errores.push('La contraseña debe tener al menos 4 caracteres.')
    }
    if (!datos.zonaHabitual || !datos.zonaHabitual.trim()) {
      errores.push('La zona habitual es obligatoria.')
    }
    return errores
  }

  existeCorreo(correo) {
    const c = (correo || '').trim().toLowerCase()
    return store.usuarios.some((u) => u.correo === c)
  }

  /** Inicio de sesión auxiliar (no es caso de uso, pero permite la demo). */
  iniciarSesion(correo, contraseña) {
    const c = (correo || '').trim().toLowerCase()
    const u = store.usuarios.find((x) => x.correo === c && x.contraseña === contraseña)
    if (!u) return { ok: false, errores: ['Correo o contraseña incorrectos.'] }
    store.sesion = u.correo
    store.save()
    return { ok: true, errores: [] }
  }

  cerrarSesion() {
    store.sesion = null
    store.save()
  }
}
