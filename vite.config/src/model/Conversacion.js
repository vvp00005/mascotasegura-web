/**
 * Conversación — hilo directo del mini chat abierto desde una publicación.
 *
 * Los hilos que nacen de una coincidencia NO usan esta entidad: sus mensajes
 * viven en `Coincidencia.mensajes` (práctica 2), de modo que un mensaje que
 * llega por el formulario "Contactar" también se ve en el chat y viceversa.
 * `ControladorChat` normaliza los dos orígenes para que la vista sólo conozca
 * una forma de mensaje: `{ id, de, texto, fecha, leido }`.
 */
export class Conversacion {
  constructor({ id, publicacionId, participantes = [], mensajes = [], creada = null }) {
    this.id = id
    this.publicacionId = publicacionId
    this.participantes = participantes // [correo, correo]
    this.mensajes = mensajes
    this.numMensajes = mensajes.length
    this.creada = creada || mensajes[0]?.fecha || new Date().toISOString()
  }

  incluye(correo) {
    return this.participantes.includes(correo)
  }

  /** La otra persona del hilo (null si el correo no participa). */
  otro(correo) {
    return this.incluye(correo) ? this.participantes.find((p) => p !== correo) || null : null
  }

  /** 4a. valida y entrega el mensaje en el hilo. */
  escribir(de, texto) {
    if (!this.incluye(de)) throw new Error('No participas en esta conversación.')
    const t = String(texto ?? '').trim()
    if (!t) throw new Error('El mensaje está vacío: no se envía nada.')
    this.numMensajes += 1
    const mensaje = { id: `m${this.numMensajes}`, de, texto: t, fecha: new Date().toISOString(), leido: false }
    this.mensajes.push(mensaje)
    return mensaje
  }

  ultimo() {
    return this.mensajes.length ? this.mensajes[this.mensajes.length - 1] : null
  }

  /** Mensajes que ha recibido `correo` y todavía no ha abierto. */
  noLeidos(correo) {
    return this.mensajes.filter((m) => m.de !== correo && !m.leido).length
  }

  /** Marca como leídos los mensajes recibidos por `correo`. Devuelve cuántos. */
  marcarLeidos(correo) {
    let n = 0
    for (const m of this.mensajes) {
      if (m.de !== correo && !m.leido) {
        m.leido = true
        n += 1
      }
    }
    return n
  }
}
