import { store } from '../store.js'
import { Conversacion } from '../model/Conversacion.js'

/**
 * ControladorChat — caso de uso "Mini chat" (extensión de REF 04).
 *
 * Permite comunicarse cuando se detecta una coincidencia o cuando se contacta
 * desde la ficha de una publicación. Hay dos orígenes de hilo y uno solo de
 * vista:
 *
 *   coincidencia → los mensajes viven en Coincidencia.mensajes (práctica 2),
 *                  de forma que lo que se escribe en "Contactar" también se
 *                  ve en el chat y viceversa.
 *   publicación  → hilo directo guardado en store.conversaciones (Conversacion).
 *
 * La vista sólo recibe mensajes normalizados `{id, de, texto, fecha, leido}`.
 *
 * Alternativas: 4a. mensaje vacío → se indica y no se envía.
 *               5a. publicación/coincidencia inactiva o cerrada → se informa.
 */
export class ControladorChat {
  /** El usuario participa en esta coincidencia (es dueño de alguna de las dos). */
  static participaDeCoincidencia(c, correo) {
    const perdida = store.pub(c.perdidaId)
    const encontrada = store.pub(c.encontradaId)
    return !!perdida && !!encontrada && [perdida.dueno, encontrada.dueno].includes(correo)
  }

  /** Normaliza los mensajes de cualquier origen para la vista. */
  normalizar(mensajes) {
    return mensajes.map((m, i) => ({ id: m.id || `m${i + 1}`, de: m.de, texto: m.texto, fecha: m.fecha, leido: !!m.leido }))
  }

  /**
   * Datos del hilo para la vista.
   *
   * `clave` puede ser: id de coincidencia (c1), id de publicación (p3, hilo
   * todavía no creado) o id de Conversacion (h1, hilo directo ya abierto).
   * Devuelve null si no existe o el usuario no participa en él.
   */
  hilo(clave, correo) {
    if (!clave || !correo) return null
    const c = store.coincidencia(clave)
    if (c) return this.hiloDesdeCoincidencia(c, correo)
    // clave de publicación (p3) o de un hilo directo ya creado (h1)
    const p = store.pub(clave)
    if (p && !p.eliminada) return this.hiloDesdePublicacion(p, store.conversacionDe(clave, correo), correo)
    const fila = store.conversacion(clave)
    if (!fila) return null
    const pub = store.pub(fila.publicacionId)
    return pub && !pub.eliminada ? this.hiloDesdePublicacion(pub, fila, correo) : null
  }

  hiloDesdeCoincidencia(c, correo) {
    if (!ControladorChat.participaDeCoincidencia(c, correo)) return null
    const perdida = store.pub(c.perdidaId)
    const encontrada = store.pub(c.encontradaId)
    const publicacion = perdida.dueno === correo ? encontrada : perdida
    const activa = c.estaActiva(store)
    const motivo =
      c.estado === 'Cerrada'
        ? 'La coincidencia está cerrada: no se puede escribir.'
        : !activa
          ? 'La publicación de la otra persona ya no está activa: no se puede escribir.'
          : null
    return {
      clave: c.id,
      tipo: 'coincidencia',
      coincidencia: c,
      publicacion,
      participantes: [perdida.dueno, encontrada.dueno],
      otra: this.usuario(publicacion.dueno),
      activo: !motivo,
      motivo,
      mensajes: this.normalizar(c.mensajes),
    }
  }

  hiloDesdePublicacion(p, fila, correo) {
    // sin hilo todavía sólo se abre si no es nuestra publicación
    const participantes = fila ? fila.participantes : [p.dueno, correo]
    if (!participantes.includes(correo)) return null
    // una publicación propia sin hilo no tiene con quién hablar
    if (p.dueno === correo && !fila) return null
    const activa = p.estado === 'Activa' || p.estado === 'Con coincidencia'
    const motivo = !activa ? 'La publicación ya no está activa: no se puede escribir.' : null
    return {
      clave: fila ? fila.id : p.id,
      tipo: 'publicacion',
      coincidencia: null,
      publicacion: p,
      fila,
      participantes,
      otra: this.usuario(this.otro(participantes, correo)),
      activo: !motivo,
      motivo,
      mensajes: this.normalizar(fila ? fila.mensajes : []),
    }
  }

  otro(participantes, correo) {
    return participantes.find((x) => x !== correo) || correo
  }

  usuario(correo) {
    const u = store.usuarios.find((x) => x.correo === correo)
    return { correo, nombre: u?.nombre || correo }
  }

  /** Resumen de un hilo para la lista de la izquierda. */
  resumen(h, correo) {
    const ultimo = h.mensajes[h.mensajes.length - 1]
    return {
      clave: h.clave,
      tipo: h.tipo,
      activo: h.activo,
      motivo: h.motivo,
      otra: h.otra,
      publicacion: h.publicacion,
      coincidencia: h.coincidencia,
      preview: ultimo ? ultimo.texto : 'Sin mensajes todavía',
      fecha: ultimo?.fecha || h.publicacion?.fecha || '',
      noLeidos: h.mensajes.filter((m) => m.de !== correo && !m.leido).length,
      total: h.mensajes.length,
    }
  }

  /** Todos los hilos del usuario, del más reciente al más antiguo. */
  hilos(correo) {
    const claves = []
    for (const c of store.coincidencias) if (ControladorChat.participaDeCoincidencia(c, correo)) claves.push(c.id)
    for (const f of store.conversaciones) if (f.incluye(correo)) claves.push(f.id)
    return claves
      .map((k) => this.hilo(k, correo))
      .filter(Boolean)
      .map((h) => this.resumen(h, correo))
      .sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)))
  }

  /** 4a/5a. valida y entrega el mensaje; devuelve la clave definitiva del hilo. */
  enviar(clave, correo, texto) {
    const t = String(texto ?? '').trim()
    if (!t) throw new Error('El mensaje está vacío: no se envía nada.')
    const h = this.hilo(clave, correo)
    if (!h) throw new Error('La conversación no existe.')
    if (!h.participantes.includes(correo)) throw new Error('No participas en esta conversación.')
    if (!h.activo) throw new Error(h.motivo || 'No se puede escribir en esta conversación.')

    let nuevaClave = h.clave
    if (h.tipo === 'coincidencia') {
      h.coincidencia.enviarMensaje(correo, t) // pasa a Contactada
    } else {
      let fila = h.fila || store.conversacionDe(h.publicacion.id, correo)
      if (!fila) {
        fila = new Conversacion({ id: store.next('h'), publicacionId: h.publicacion.id, participantes: h.participantes })
        store.conversaciones.push(fila)
      }
      fila.escribir(correo, t)
      nuevaClave = fila.id
    }
    store.save()
    return nuevaClave
  }

  /** Al abrir el hilo se leen los mensajes recibidos. */
  marcarLeidos(clave, correo) {
    const c = store.coincidencia(clave)
    if (c && ControladorChat.participaDeCoincidencia(c, correo)) {
      let n = 0
      for (const m of c.mensajes) {
        if (m.de !== correo && !m.leido) {
          m.leido = true
          n += 1
        }
      }
      if (n) store.save()
      return
    }
    const fila = store.conversacion(clave)
    if (fila && fila.marcarLeidos(correo)) store.save()
  }
}
