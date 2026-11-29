import { Coincidencia } from '../model/Coincidencia.js'
import { Conversacion } from '../model/Conversacion.js'
import { Notificacion } from '../model/Notificacion.js'
import { store } from '../store.js'

/**
 * ControladorCoincidencias — casos de uso "Ver coincidencias" y "Contactar".
 *
 * Ver coincidencias: acceso → mostrar publicaciones activas → seleccionar →
 *   buscar del tipo contrario por especie y zona → mostrar lista → detalle.
 *   Alternativas: 2a. sin publicaciones activas → indicarlo y proponer publicar.
 *                 4a. sin coincidencias → informar y sugerir volver más tarde.
 * Contactar: elegir → formulario → escribir → enviar → entregar → confirmar.
 *   Alternativas: 3a. cancelar → no se envía nada. 4a. mensaje vacío → indicarlo.
 *                 5a. la publicación de la otra persona ya no está activa → informar.
 */
export class ControladorCoincidencias {
  /** Paso 2: publicaciones activas del usuario (para elegir). */
  publicacionesActivas(correo) {
    return store.publicaciones.filter(
      (p) => p.dueno === correo && (p.estado === 'Activa' || p.estado === 'Con coincidencia'),
    )
  }

  /** Paso 4: publicaciones del tipo contrario con la misma especie y zona. */
  buscar(publicacionId) {
    const pub = store.pub(publicacionId)
    if (!pub) return []
    return pub.buscarCoincidencias(store.publicaciones)
  }

  /** Paso 6: crea (o reutiliza) la coincidencia y pasa a Consultada. */
  seleccionar(perdidaId, encontradaId) {
    let c = store.coincidencias.find(
      (x) =>
        (x.perdidaId === perdidaId && x.encontradaId === encontradaId) ||
        (x.perdidaId === encontradaId && x.encontradaId === perdidaId),
    )
    if (!c) {
      const perdida = store.pub(perdidaId)
      const [pid, eid] = perdida?.tipo === 'perdida' ? [perdidaId, encontradaId] : [encontradaId, perdidaId]
      c = new Coincidencia({ id: store.next('c'), perdidaId: pid, encontradaId: eid })
      store.coincidencias.push(c)
      store.pub(pid)?.nuevaCoincidencia()
      store.pub(eid)?.nuevaCoincidencia()
      store.save()
    }
    return c.consultarDetalle()
  }

  /**
   * Paso inicial de "Contactar" (secuencia 02): devuelve los datos del
   * formulario. El origen puede ser una coincidencia (flujo REF 04) o una
   * publicación concreta (contacto directo desde su ficha).
   */
  contactar(id, correo) {
    const c = store.coincidencia(id)
    if (c) {
      const { perdida, encontrada } = this.combinar(c.perdidaId, c.encontradaId)
      const otra = perdida?.dueno === correo ? encontrada : perdida
      if (!otra) return null
      return { origen: 'coincidencia', id, publicacion: otra, coincidencia: c }
    }
    const p = store.pub(id)
    if (!p) return null
    return { origen: 'publicacion', id, publicacion: p, coincidencia: null }
  }

  /** 4a. el mensaje no puede estar vacío (paso validar(mensaje) de la secuencia). */
  validar(texto) {
    if (!texto || !texto.trim()) throw new Error('El mensaje está vacío: no se envía nada.')
  }

  /**
   * Flujo de Contactar: valida y entrega el mensaje.
   *
   * - Origen coincidencia → el mensaje queda en el hilo (Coincidencia.enviarMensaje).
   * - Origen publicación  → se avisa al propietario con una Notificación,
   *   reutilizando su máquina de estados (Pendiente → Enviada) y su reintento.
   */
  enviar(id, correo, texto) {
    this.validar(texto)
    const c = store.coincidencia(id)
    return c ? this.enviarEnCoincidencia(c, correo, texto) : this.enviarDirecto(id, correo, texto)
  }

  /** 5a. la publicación de la otra persona debe seguir activa. */
  enviarEnCoincidencia(c, correo, texto) {
    if (!c.estaActiva(store)) {
      throw new Error('No se puede contactar: la publicación de la otra persona ya no está activa.')
    }
    c.enviarMensaje(correo, texto)
    store.save()
    return c
  }

  /** Contacto directo desde la ficha de una publicación. */
  enviarDirecto(publicacionId, correo, texto) {
    const p = store.pub(publicacionId)
    if (!p) throw new Error('La publicación no existe.')
    if (p.dueno === correo) throw new Error('Esta publicación es tuya: no puedes contactarte a ti mismo.')
    if (p.estado !== 'Activa' && p.estado !== 'Con coincidencia') {
      throw new Error('No se puede contactar: la publicación ya no está activa. El caso termina.')
    }
    const emisor = store.usuarios.find((u) => u.correo === correo)
    const n = new Notificacion({
      id: store.next('n'),
      usuario: p.dueno,
      publicacionId: p.id,
      resumen: `Mensaje de ${emisor?.nombre || correo}: “${texto.trim().slice(0, 120)}”`,
      estado: 'Pendiente',
      tipo: 'mensaje',
    })
    store.notificaciones.push(n)
    // el sistema reintenta el envío: el primer intento falla, el segundo sale
    if (!n.enviar()) n.enviar()

    // además se abre (o reutiliza) el hilo del mini chat, de modo que las dos
    // personas puedan seguir hablando desde #/chat
    let hilo = store.conversacionDe(p.id, correo)
    if (!hilo) {
      hilo = new Conversacion({ id: store.next('h'), publicacionId: p.id, participantes: [p.dueno, correo] })
      store.conversaciones.push(hilo)
    }
    hilo.escribir(correo, texto)

    store.save()
    return n
  }

  /** Combinar las dos publicaciones de la pareja para mostrarlas juntas. */
  combinar(perdidaId, encontradaId) {
    return { perdida: store.pub(perdidaId), encontrada: store.pub(encontradaId) }
  }
}
