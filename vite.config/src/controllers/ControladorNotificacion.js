import { store } from '../store.js'

/**
 * ControladorNotificación — caso de uso "Recibir notificación de coincidencia".
 *
 * Flujo: detectar publicación coincidente → generar notificación → enviarla →
 *   el usuario la recibe → accede y consulta la coincidencia.
 * Alternativas: 3a. falla el envío → reintento y, si persiste, queda pendiente.
 *               5a. no se abre → permanece sin leer.
 *
 * La generación/llamada desde altaPublicacion cubre los pasos 1-3; aquí se
 * gestionan los pasos 4-5 (entregar, abrir, consultar).
 */
export class ControladorNotificacion {
  /** Paso 4-5: notificaciones del usuario con su estado de lectura. */
  avisar(correo) {
    return store.notificacionesDe(correo)
  }

  /** Paso 5: el usuario accede a la notificación → pasa a Leída. */
  abrir(notificacionId) {
    const n = store.notificaciones.find((x) => x.id === notificacionId)
    if (!n) return null
    n.abrirNotificacion()
    store.save()
    return n
  }

  /** Destino de "acceder a la notificación": la coincidencia que señala. */
  consultarCoincidencia(notificacionId) {
    const n = store.notificaciones.find((x) => x.id === notificacionId)
    if (!n) return null
    const pub = store.pub(n.publicacionId)
    if (!pub) return null
    return store.coincidencias.find(
      (c) =>
        (c.perdidaId === pub.id || c.encontradaId === pub.id) && c.estado !== 'Cerrada',
    )
  }

  eliminar(notificacionId) {
    const n = store.notificaciones.find((x) => x.id === notificacionId)
    if (n) {
      n.eliminarNotificacion()
      store.save()
    }
  }
}
