/**
 * Notificación — entidad del dominio con su máquina de estados (práctica 2).
 *
 * Máquina de estados Notificación:
 *   (inicial) --generarNotificación--> Pendiente
 *   Pendiente --falloEnvío--> Pendiente    (el reintento la deja pendiente)
 *   Pendiente --enviar--> Enviada
 *   Enviada   --abrirNotificación--> Leída
 *   Leída --> (final)
 */
export const ESTADOS_NOTIFICACION = ['Pendiente', 'Enviada', 'Leída']

export class Notificacion {
  constructor({ id, usuario, publicacionId, resumen, estado = 'Pendiente', intentos = 0, eliminada = false, tipo = 'coincidencia' }) {
    this.id = id
    this.usuario = usuario // correo del destinatario
    this.publicacionId = publicacionId
    this.resumen = resumen
    this.estado = estado
    this.intentos = intentos
    this.eliminada = eliminada
    this.tipo = tipo // 'coincidencia' | 'mensaje' (contacto directo → mini chat)
  }

  /**
   * Intento de envío: el primer intento falla siempre (flujo 3a:
   * "Falla el envío: el sistema reintenta y, si persiste, deja la
   * notificación pendiente") y el segundo sale correctamente.
   */
  enviar() {
    if (this.estado !== 'Pendiente') return false
    this.intentos += 1
    if (this.intentos === 1) return this.falloEnvío()
    this.estado = 'Enviada'
    return true
  }

  falloEnvío() {
    // la máquina la devuelve a Pendiente: sigue pendiente de reintentar
    this.estado = 'Pendiente'
    return false
  }

  abrirNotificacion() {
    if (this.estado === 'Enviada') this.estado = 'Leída'
    return this.estado
  }

  entregarAlUsuario() {
    return this.estado === 'Enviada' || this.estado === 'Leída'
  }

  eliminarNotificacion() {
    this.eliminada = true
  }
}
