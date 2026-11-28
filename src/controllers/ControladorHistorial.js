import { store } from '../store.js'

/**
 * ControladorHistorial — caso de uso "Consultar historial de publicaciones".
 *
 * Flujo: acceder al historial → recuperar todas las publicaciones →
 *   mostrarlas con tipo, fecha y estado → seleccionar → mostrar detalle.
 * Alternativa 2a: no tiene publicaciones → mensaje y el caso termina.
 *
 * Es además el punto de acceso (paso 1) de "Marcar mascota como recuperada".
 */
export class ControladorHistorial {
  /** Pasos 1-3: todas las publicaciones del usuario. */
  verHistorial(correo) {
    return store.publicaciones
      .filter((p) => p.dueno === correo)
      .sort((a, b) => b.fecha.localeCompare(a.fecha))
  }

  /** Pasos 4-5: detalle de la publicación seleccionada. */
  seleccionar(publicacionId) {
    const pub = store.pub(publicacionId)
    return pub ? pub.detalle() : null
  }
}
