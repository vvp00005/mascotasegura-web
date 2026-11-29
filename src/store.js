import { Usuario } from './model/Usuario.js'
import { Publicacion } from './model/Publicacion.js'
import { Coincidencia } from './model/Coincidencia.js'
import { Notificacion } from './model/Notificacion.js'
import { Conversacion } from './model/Conversacion.js'
import { fusionar } from './model/sincronizar.js'
import { descargarDatos, subirDatos } from './api.js'

const KEY = 'mascotasegura.demo.v2'

/** Retardo de la subida al servidor (se agrupan los cambios seguidos). */
let temporizadorSubida = null
/** Reintentos de subida fallida (el servidor puede estar arrancando). */
let intentosSubida = 0

/**
 * Mensajes de ejemplo del mini chat.
 *
 * - C1: hilo de la coincidencia c1 (Toby). Sus mensajes se guardan en la
 *   propia Coincidencia, que así queda en estado "Contactada".
 * - H1: hilo directo abierto desde la ficha de una publicación ajena.
 */
const MENSAJES_DEMO = {
  c1: [
    { id: 'm1', de: 'carlos@ujaen.es', texto: '¡Hola Valeria! Creo que Toby es el cachorro labrador que encontré junto al parque.', fecha: '2026-11-26T10:05:00.000Z', leido: true },
    { id: 'm2', de: 'carlos@ujaen.es', texto: '¿Te viene bien quedar hoy a las 18:00 en la plaza para devolvértelo?', fecha: '2026-11-27T09:30:00.000Z', leido: false },
  ],
  h1: {
    id: 'h1',
    publicacionId: 'p3',
    participantes: ['marta@ujaen.es', 'valeria@ujaen.es'],
    mensajes: [
      { id: 'm1', de: 'valeria@ujaen.es', texto: '¡Hola Marta! Creo que he visto a Nube cerca del parque de la zona norte.', fecha: '2026-11-27T18:12:00.000Z', leido: true },
      { id: 'm2', de: 'marta@ujaen.es', texto: '¡Gracias! ¿Puedes decirme exactamente dónde la viste por última vez?', fecha: '2026-11-27T18:40:00.000Z', leido: false },
    ],
  },
}

function seed() {
  const usuarios = [
    new Usuario({ id: 'u1', nombre: 'Valeria', correo: 'valeria@ujaen.es', contraseña: 'demo1234', zonaHabitual: 'Centro' }),
    new Usuario({ id: 'u2', nombre: 'Carlos', correo: 'carlos@ujaen.es', contraseña: 'demo1234', zonaHabitual: 'Centro' }),
    new Usuario({ id: 'u3', nombre: 'Marta', correo: 'marta@ujaen.es', contraseña: 'demo1234', zonaHabitual: 'Norte' }),
    new Usuario({ id: 'u4', nombre: 'Luis', correo: 'luis@ujaen.es', contraseña: 'demo1234', zonaHabitual: 'Sur' }),
  ]

  const publicaciones = [
    // Publicación activa de la usuaria de demo con coincidencia encontrada
    new Publicacion({ id: 'p1', dueno: 'valeria@ujaen.es', tipo: 'perdida', especie: 'Perro', descripción: 'Toby, labrador marrón, collar azul, muy miedoso.', fotografía: '/fotos/toby.jpg', zona: 'Centro', fecha: '2026-11-20' }),
    new Publicacion({ id: 'p2', dueno: 'carlos@ujaen.es', tipo: 'encontrada', especie: 'Perro', descripción: 'Cachorro labrador encontrado junto al parque, sin chip.', fotografía: '/fotos/cachorro.jpg', zona: 'Centro', fecha: '2026-11-24' }),
    // Otras publicaciones de otros usuarios
    new Publicacion({ id: 'p3', dueno: 'marta@ujaen.es', tipo: 'perdida', especie: 'Gato', descripción: 'Nube, gato atigrado, ojos verdes, responde al nombre.', fotografía: '/fotos/nube.jpg', zona: 'Norte', fecha: '2026-11-22' }),
    new Publicacion({ id: 'p4', dueno: 'luis@ujaen.es', tipo: 'encontrada', especie: 'Gato', descripción: 'Gato atigrado encontrado en la zona norte, muy cariñoso.', fotografía: '/fotos/naranja.jpg', zona: 'Norte', fecha: '2026-11-25' }),
    new Publicacion({ id: 'p5', dueno: 'carlos@ujaen.es', tipo: 'perdida', especie: 'Ave', descripción: 'Coco, periquito verde y amarillo, escapó del balcón.', fotografía: '/fotos/coco.jpg', zona: 'Sur', fecha: '2026-11-18' }),
    new Publicacion({ id: 'p6', dueno: 'luis@ujaen.es', tipo: 'encontrada', especie: 'Perro', descripción: 'Perro pequeño negro con chaleco rosado encontrado en la plaza.', fotografía: '/fotos/negro.jpg', zona: 'Sur', fecha: '2026-11-26' }),
    new Publicacion({ id: 'p7', dueno: 'marta@ujaen.es', tipo: 'perdida', especie: 'Conejo', descripción: 'Oreo, conejo blanco y negro, orejas largas.', fotografía: '/fotos/oreo.jpg', zona: 'Centro', fecha: '2026-11-10', estado: 'Recuperada' }),
  ]

  const coincidencias = [
    // c1 ya tiene hilo de chat abierto (mensajes del mini chat)
    new Coincidencia({
      id: 'c1',
      perdidaId: 'p1',
      encontradaId: 'p2',
      estado: 'Contactada',
      numMensajes: MENSAJES_DEMO.c1.length,
      mensajes: MENSAJES_DEMO.c1.map((m) => ({ ...m })),
    }),
    new Coincidencia({ id: 'c2', perdidaId: 'p3', encontradaId: 'p4', estado: 'Propuesta' }),
  ]

  const conversaciones = [new Conversacion({ ...MENSAJES_DEMO.h1, mensajes: MENSAJES_DEMO.h1.mensajes.map((m) => ({ ...m })) })]

  const notificaciones = [
    new Notificacion({ id: 'n1', usuario: 'valeria@ujaen.es', publicacionId: 'p1', resumen: 'Posible coincidencia con tu publicación "Toby" (Perro · Centro)', estado: 'Enviada' }),
    new Notificacion({ id: 'n2', usuario: 'marta@ujaen.es', publicacionId: 'p3', resumen: 'Posible coincidencia con tu publicación "Nube" (Gato · Norte)', estado: 'Enviada' }),
  ]

  // numCoincidencias inicial según las coincidencias sembradas
  for (const c of coincidencias) {
    const p = publicaciones.find((x) => x.id === c.perdidaId)
    if (p) p.nuevaCoincidencia()
  }

  return { usuarios, publicaciones, coincidencias, conversaciones, notificaciones, seq: { u: 5, p: 8, c: 3, n: 3, h: 2 }, sesion: null }
}

export const store = {
  usuarios: [],
  publicaciones: [],
  coincidencias: [],
  conversaciones: [],
  notificaciones: [],
  seq: { u: 1, p: 1, c: 1, n: 1, h: 1 },
  sesion: null,
  estadoSincro: 'local', // 'local' (sin backend) | 'compartido' (sincronizado)

  /** Instantánea de lo que se comparte entre navegadores (sin la sesión). */
  snapshot() {
    return {
      usuarios: this.usuarios,
      publicaciones: this.publicaciones,
      coincidencias: this.coincidencias,
      conversaciones: this.conversaciones,
      notificaciones: this.notificaciones,
      seq: this.seq,
    }
  },

  /** Sustituye el contenido por una instantánea JSON, rehidratando entidades. */
  aplicar(datos) {
    this.usuarios = (datos.usuarios || []).map((u) => new Usuario(u))
    this.publicaciones = (datos.publicaciones || []).map((p) => new Publicacion(p))
    this.coincidencias = (datos.coincidencias || []).map((c) => new Coincidencia(c))
    this.notificaciones = (datos.notificaciones || []).map((n) => new Notificacion(n))
    // partidas guardadas anteriores al mini chat: se crean sin hilos
    this.conversaciones = (datos.conversaciones || []).map((c) => new Conversacion(c))
    this.seq = { u: 1, p: 1, c: 1, n: 1, h: 1, ...datos.seq }
  },

  load() {
    try {
      const raw = localStorage.getItem(KEY)
      if (raw) {
        const data = JSON.parse(raw)
        this.aplicar(data)
        this.sesion = data.sesion
        this.sembrarChatDemo()
        return
      }
    } catch {
      /* datos corruptos: se resembran */
    }
    this.reset()
  },

  save() {
    localStorage.setItem(KEY, JSON.stringify({ ...this.snapshot(), sesion: this.sesion }))
    this.programarSubida()
  },

  /**
   * Sube los cambios al servidor, agrupando los que ocurran seguidos.
   * Sólo en el navegador: las pruebas de nodo no hablan con ningún servidor.
   */
  programarSubida() {
    if (typeof document === 'undefined') return
    clearTimeout(temporizadorSubida)
    intentosSubida = 0
    temporizadorSubida = setTimeout(() => this.subir(), 700)
  },

  /**
   * Sube la instantánea al servidor.
   *
   * Si no responde (el plan gratuito se duerme y tarda en despertar, o hay
   * un corte) se reintenta con una espera creciente. Sin esto, lo publicado
   * en un mal momento se quedaría **sólo en este navegador**.
   * @returns {Promise<boolean>} true si el servidor la ha aceptado
   */
  async subir() {
    if (await subirDatos(this.snapshot())) {
      this.estadoSincro = 'compartido'
      intentosSubida = 0
      return true
    }
    if (intentosSubida < 5) {
      const espera = 3000 + 2000 * intentosSubida
      intentosSubida += 1
      temporizadorSubida = setTimeout(() => this.subir(), espera)
    }
    return false
  },

  /**
   * Descarga lo que hay en el servidor y lo fusiona con lo local: así lo que
   * publica una persona le aparece a las demás (y al revés).
   *
   * @returns {Promise<boolean>} true si ha cambiado algo y hay que repintar
   */
  async sincronizar() {
    const remoto = await descargarDatos()
    if (!remoto) {
      this.estadoSincro = 'local'
      return false
    }
    this.estadoSincro = 'compartido'
    // Servidor vacío (en Render el disco se vacía en cada despliegue): lo que
    // hay aquí se vuelve a subir, o los datos de todos quedarían sólo en el
    // navegador de cada uno.
    if (!Array.isArray(remoto.usuarios)) {
      this.programarSubida()
      return false
    }
    const antes = JSON.stringify(this.snapshot())
    const fusionado = fusionar(this.snapshot(), remoto)
    if (JSON.stringify(fusionado) === antes) return false
    this.aplicar(fusionado)
    localStorage.setItem(KEY, JSON.stringify({ ...this.snapshot(), sesion: this.sesion }))
    this.programarSubida()
    return true
  },

  /**
   * Partidas guardadas antes de existir el mini chat no tienen ningún mensaje:
   * en ese caso se añade el hilo de ejemplo, sin tocar lo demás.
   */
  sembrarChatDemo() {
    const hayMensajes = this.coincidencias.some((c) => c.mensajes.length > 0)
    if (this.conversaciones.length > 0 || hayMensajes) return
    const c = this.coincidencia('c1')
    if (c) {
      c.estado = 'Contactada'
      c.numMensajes = MENSAJES_DEMO.c1.length
      c.mensajes = MENSAJES_DEMO.c1.map((m) => ({ ...m }))
    }
    if (this.pub(MENSAJES_DEMO.h1.publicacionId)) {
      this.conversaciones.push(new Conversacion({ ...MENSAJES_DEMO.h1, mensajes: MENSAJES_DEMO.h1.mensajes.map((m) => ({ ...m })) }))
      this.seq.h = Math.max(this.seq.h || 1, 2)
    }
    this.save()
  },

  reset() {
    Object.assign(this, seed())
    this.save()
  },

  next(tipo) {
    const n = this.seq[tipo]
    this.seq[tipo] = n + 1
    // Sufijo aleatorio: dos navegadores que crean a la vez (con el mismo
    // contador local) no colisionan cuando el servidor fusiona los datos.
    return `${tipo}${n}${Math.random().toString(36).slice(2, 6).padEnd(4, '0')}`
  },

  current() {
    return this.usuarios.find((u) => u.correo === this.sesion) || null
  },

  pub(id) {
    return this.publicaciones.find((p) => p.id === id) || null
  },

  coincidencia(id) {
    return this.coincidencias.find((c) => c.id === id) || null
  },

  conversacion(id) {
    return this.conversaciones.find((c) => c.id === id) || null
  },

  /** Hilo directo ya abierto sobre una publicación entre dos personas. */
  conversacionDe(publicacionId, correo) {
    return this.conversaciones.find((c) => c.publicacionId === publicacionId && c.incluye(correo)) || null
  },

  notificacionesDe(correo) {
    return this.notificaciones.filter((n) => n.usuario === correo && !n.eliminada)
  },

  noLeidas(correo) {
    return this.notificacionesDe(correo).filter((n) => n.estado === 'Enviada').length
  },

  /** Mensajes del mini chat pendientes de leer (coincidencias + hilos directos). */
  noLeidosChat(correo) {
    let n = 0
    for (const c of this.coincidencias) {
      const pubs = [this.pub(c.perdidaId), this.pub(c.encontradaId)]
      if (!pubs.some((p) => p && p.dueno === correo)) continue
      n += c.mensajes.filter((m) => m.de !== correo && !m.leido).length
    }
    for (const h of this.conversaciones) {
      if (h.incluye(correo)) n += h.noLeidos(correo)
    }
    return n
  },
}
