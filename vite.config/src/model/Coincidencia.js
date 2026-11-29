/**
 * Coincidencia — entidad del dominio con su máquina de estados (práctica 2).
 *
 * Máquina de estados Coincidencia:
 *   (inicial) → Propuesta     (se propone al detectar la pareja)
 *   Propuesta → Consultada    (consultarDetalle)
 *   Consultada → Contactada   (enviarMensaje)
 *   Contactada → Contactada   (bucle: llegar más mensajes)
 *   cualquiera → Cerrada      (dejarDeNotificar / cerrada al recuperar la mascota)
 */
export const ESTADOS_COINCIDENCIA = ['Propuesta', 'Consultada', 'Contactada', 'Cerrada']

export class Coincidencia {
  constructor({ id, perdidaId, encontradaId, estado = 'Propuesta', numMensajes = 0, mensajes = [] }) {
    this.id = id
    this.perdidaId = perdidaId
    this.encontradaId = encontradaId
    this.estado = estado
    this.numMensajes = numMensajes
    this.mensajes = mensajes // [{id, de, texto, fecha, leido}] — hilo del mini chat
  }

  resumen(perdida) {
    const p = perdida
    return p ? `${p.especie} · ${p.zona}` : 'Coincidencia'
  }

  /** ¿Siguen activas las dos publicaciones de la pareja? (regla del flujo 5a de Contactar) */
  estaActiva(store) {
    const a = store.pub(this.perdidaId)
    const b = store.pub(this.encontradaId)
    const abierta = (p) => p && !p.eliminada && (p.estado === 'Activa' || p.estado === 'Con coincidencia')
    return abierta(a) && abierta(b)
  }

  consultarDetalle() {
    if (this.estado === 'Propuesta') this.estado = 'Consultada'
    return this
  }

  /** Flujo de Contactar: valida y entrega el mensaje a la otra persona. */
  enviarMensaje(de, texto) {
    if (!texto || !texto.trim()) throw new Error('El mensaje está vacío: no se envía nada.')
    if (this.estado === 'Cerrada') throw new Error('La coincidencia está cerrada: no se puede contactar.')
    this.entregarMensaje(de, texto.trim())
    if (this.estado !== 'Contactada') this.estado = 'Contactada'
    return true
  }

  entregarMensaje(de, texto) {
    this.numMensajes += 1
    this.mensajes.push({ id: `m${this.numMensajes}`, de, texto, fecha: new Date().toISOString(), leido: false })
  }

  dejarDeNotificar() {
    this.estado = 'Cerrada'
  }
}
