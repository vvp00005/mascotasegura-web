import { Publicacion } from '../model/Publicacion.js'
import { Coincidencia } from '../model/Coincidencia.js'
import { Notificacion } from '../model/Notificacion.js'
import { store } from '../store.js'

/**
 * Alta de publicación compartida por los casos "Publicar mascota perdida"
 * y "Publicar mascota encontrada": validar datos → registrar como activa →
 * buscar coincidencias → notificar a los propietarios afectados.
 *
 * Pasos 5-7 de ambas historias de caso (práctica 1).
 */
export function altaPublicacion(datos, tipo, dueno) {
  const errores = validarDatos(datos, tipo)
  if (errores.length > 0) return { ok: false, errores }

  const publicacion = new Publicacion({
    id: store.next('p'),
    dueno,
    tipo,
    especie: datos.especie.trim(),
    descripción: datos.descripción.trim(),
    fotografía: (datos.fotografía || '').trim() || '/fotos/cachorro.jpg',
    zona: datos.zona.trim(),
    fecha: new Date().toISOString().slice(0, 10),
    estado: 'Activa',
  })
  store.publicaciones.push(publicacion)

  // paso 7: buscar posibles coincidencias y notificar a los propietarios
  const coincidencias = buscarYNotificar(publicacion)
  store.save()
  return { ok: true, errores: [], publicacion, coincidencias }
}

/** Paso 7 de ambos casos de uso: crear la coincidencia y avisar al otro usuario. */
export function buscarYNotificar(publicacion) {
  const candidatas = publicacion.buscarCoincidencias(store.publicaciones)
  const creadas = []
  for (const otra of candidatas) {
    const yaExiste = store.coincidencias.some(
      (c) =>
        (c.perdidaId === publicacion.id && c.encontradaId === otra.id) ||
        (c.perdidaId === otra.id && c.encontradaId === publicacion.id),
    )
    if (yaExiste) continue

    const [perdidaId, encontradaId] =
      publicacion.tipo === 'perdida' ? [publicacion.id, otra.id] : [otra.id, publicacion.id]
    const c = new Coincidencia({ id: store.next('c'), perdidaId, encontradaId })
    store.coincidencias.push(c)
    store.pub(perdidaId)?.nuevaCoincidencia()
    store.pub(encontradaId)?.nuevaCoincidencia()
    avisarPropietarios(c)
    creadas.push(c)
  }
  return creadas
}

/** Genera la notificación de cada propietario e intenta enviarla (flujo 3a). */
function avisarPropietarios(coincidencia) {
  const perdida = store.pub(coincidencia.perdidaId)
  const encontrada = store.pub(coincidencia.encontradaId)
  for (const [pub, otra] of [
    [perdida, encontrada],
    [encontrada, perdida],
  ]) {
    if (!pub || !otra) continue
    const n = new Notificacion({
      id: store.next('n'),
      usuario: pub.dueno,
      publicacionId: pub.id,
      resumen: `Posible coincidencia con tu publicación (${otra.especie} · ${otra.zona})`,
      estado: 'Pendiente',
    })
    store.notificaciones.push(n)
    // el sistema reintenta el envío: el primer intento falla, el segundo sale
    if (!n.enviar()) n.enviar()
  }
}

/** 5a./5b. validación de datos obligatorios y formato de la fotografía. */
function validarDatos(datos, tipo) {
  const errores = []
  if (!datos.especie || !datos.especie.trim()) errores.push('La especie es obligatoria.')
  if (!datos.descripción || !datos.descripción.trim()) errores.push('La descripción es obligatoria.')
  if (!datos.zona || !datos.zona.trim()) errores.push('La zona es obligatoria.')
  if (!datos.fotografía || !datos.fotografía.trim()) {
    errores.push('La fotografía es obligatoria.')
  } else if (!esFormatoValidoFoto(datos.fotografía)) {
    errores.push(
      'La fotografía no es una dirección de imagen válida: debe empezar por https://, http:// o /fotos/.',
    )
  }
  if (tipo !== 'perdida' && tipo !== 'encontrada') errores.push('Tipo de publicación no válido.')
  return errores
}

/**
 * 5b. Formato de la fotografía.
 *
 * La URL no tiene por qué terminar en extensión (muchos servicios devuelven
 * la imagen en una ruta como `…/photo/12345`), así que solo se comprueba que
 * sea una dirección cargable: http(s), una ruta local bajo /fotos/ o un
 * dataURL de imagen.
 */
function esFormatoValidoFoto(foto) {
  const f = foto.trim()
  if (f.startsWith('data:image/')) return true
  if (/^https?:\/\/[^\s]+$/i.test(f)) return true
  if (/^\/[^\s]*$/.test(f)) return true
  // por compatibilidad con la demo se aceptan también emojis como "fotografía"
  return [...f].length <= 4 && [...f].every((ch) => ch.codePointAt(0) > 0x2000)
}
