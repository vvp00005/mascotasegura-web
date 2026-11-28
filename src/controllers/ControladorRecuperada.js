import { store } from '../store.js'

/**
 * ControladorRecuperada — caso de uso "Marcar mascota como recuperada".
 *
 * Flujo: acceder a publicaciones → seleccionar la perdida → elegir "Marcar
 * como recuperada" → pedir confirmación → confirmar → cambiar estado →
 * dejar de generar coincidencias y notificaciones.
 * Alternativa 5a: el propietario cancela → se mantiene activa.
 *
 * Se apoya en ControladorHistorial para el paso 1 (acceso a publicaciones).
 */
export class ControladorRecuperada {
  /** Paso 1-2: publicaciones perdidas del propietario (candidatas a recuperar). */
  verPublicaciones(correo) {
    return store.publicaciones.filter((p) => p.dueno === correo && p.tipo === 'perdida')
  }

  /**
   * Pasos 4-6: pedir confirmación y, si se confirma, cambiar el estado.
   * @param {boolean} confirmado — false = alternativa 5a (cancelar).
   */
  recuperar(publicacionId, confirmado) {
    if (!confirmado) return { ok: false, motivo: 'cancelado' } // 5a: se mantiene activa
    const pub = store.pub(publicacionId)
    if (!pub) throw new Error('Publicación no encontrada.')
    pub.marcarRecuperada() // lanza error si ya estaba cerrada

    // paso 7: cerrar sus coincidencias y dejar de notificar
    for (const c of store.coincidencias) {
      if ((c.perdidaId === pub.id || c.encontradaId === pub.id) && c.estado !== 'Cerrada') {
        c.dejarDeNotificar()
      }
    }
    pub.cerrarCoincidencias()
    for (const n of store.notificaciones) {
      if (n.publicacionId === pub.id && !n.eliminada) n.eliminarNotificacion()
    }
    store.save()
    return { ok: true, publicacion: pub }
  }

  /** Confirmación del diálogo (paso 4). */
  responder(confirmado) {
    return confirmado
  }
}
