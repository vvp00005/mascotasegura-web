/**
 * sincronizar.js — fusión de datos entre el almacén local (localStorage) y el
 * servidor (`data/db.json`).
 *
 * El prototipo guarda en localStorage, que es **por navegador**: sin esta capa,
 * lo que publica una persona no le aparece a las demás. La sincronización
 * funciona así:
 *
 *   1. Al arrancar (y cada pocos segundos) el cliente descarga `GET /api/db`.
 *   2. Fusiona lo remoto con lo local mediante `fusionar()`, sin perder nada
 *      de ninguno de los dos lados.
 *   3. Sube el resultado (`POST /api/db`); el servidor vuelve a fusionar con
 *      lo que ya tenía y lo guarda en `data/db.json`.
 *
 * Reglas de fusión (siempre por `id`):
 *
 *   - **Unión por id**: lo que sólo existe en un lado se conserva tal cual.
 *   - **Mismo id en los dos lados**: gana lo que llega (última escritura), salvo:
 *       · *publicaciones*  → si alguno de los dos la marcó eliminada, sigue
 *         eliminada, y se queda con el estado más avanzado de su máquina de
 *         estados (práctica 2) y el mayor `numCoincidencias`.
 *       · *coincidencias*  → los mensajes se unen por id (no se pierde ninguno
 *         y se ordenan por fecha) y el estado es el más avanzado.
 *       · *conversaciones* → igual: unión de mensajes y de participantes.
 *       · *notificaciones* → estado más avanzado (Pendiente → Enviada → Leída),
 *         y si alguno la marcó eliminada, se queda eliminada.
 *   - **seq**: el máximo de cada contador, para que los identificadores nuevos
 *     de cada navegador no colisionen (además, `store.next()` añade un sufijo
 *     aleatorio).
 *
 * El módulo es puro (sin `fetch`, sin `localStorage`): lo usan tanto la SPA
 * como `server.js`, y se puede probar con `test_flujos.mjs`.
 */
import { ESTADOS } from './Publicacion.js'
import { ESTADOS_COINCIDENCIA } from './Coincidencia.js'
import { ESTADOS_NOTIFICACION } from './Notificacion.js'

/** Colecciones compartidas entre navegadores (la sesión NO se comparte). */
export const COLECCIONES = ['usuarios', 'publicaciones', 'coincidencias', 'conversaciones', 'notificaciones']

/** Devuelve el estado más avanzado de una máquina de estados conocida. */
function masAvanzado(orden, a, b) {
  const i = orden.indexOf(a)
  const j = orden.indexOf(b)
  return j > i ? b : a ?? b
}

/** Unión de dos listas de entidades por `id`; `mezclar` resuelve los empates. */
function union(local, remoto, mezclar) {
  const res = new Map()
  for (const x of local || []) if (x && x.id != null) res.set(x.id, x)
  for (const x of remoto || []) {
    if (!x || x.id == null) continue
    const previo = res.get(x.id)
    res.set(x.id, previo && mezclar ? mezclar(previo, x) : x)
  }
  return [...res.values()]
}

/** Unión de mensajes por id (el `leído` marcado por cualquiera se respeta). */
function mensajes(a, b) {
  return union(a, b, (x, y) => ({ ...y, leido: !!(x.leido || y.leido) })).sort(
    (m, n) => String(m.fecha || '').localeCompare(String(n.fecha || '')),
  )
}

function mezclarPublicacion(a, b) {
  return {
    ...b,
    estado: masAvanzado(ESTADOS, a.estado, b.estado),
    eliminada: !!(a.eliminada || b.eliminada),
    numCoincidencias: Math.max(a.numCoincidencias || 0, b.numCoincidencias || 0),
  }
}

function mezclarCoincidencia(a, b) {
  const ms = mensajes(a.mensajes, b.mensajes)
  return {
    ...b,
    mensajes: ms,
    numMensajes: ms.length,
    estado: masAvanzado(ESTADOS_COINCIDENCIA, a.estado, b.estado),
  }
}

function mezclarConversacion(a, b) {
  return {
    ...b,
    mensajes: mensajes(a.mensajes, b.mensajes),
    participantes: [...new Set([...(a.participantes || []), ...(b.participantes || [])])],
  }
}

function mezclarNotificacion(a, b) {
  return {
    ...b,
    estado: masAvanzado(ESTADOS_NOTIFICACION, a.estado, b.estado),
    eliminada: !!(a.eliminada || b.eliminada),
    intentos: Math.max(a.intentos || 0, b.intentos || 0),
  }
}

const MEZCLAS = {
  publicaciones: mezclarPublicacion,
  coincidencias: mezclarCoincidencia,
  conversaciones: mezclarConversacion,
  notificaciones: mezclarNotificacion,
  usuarios: undefined, // gana lo que llega
}

/** Contadores de ids: el máximo de ambos lados. */
function fusionarSeq(local, remoto) {
  const res = { ...(local || {}) }
  for (const [k, v] of Object.entries(remoto || {})) res[k] = Math.max(res[k] || 0, v || 0)
  return res
}

/**
 * Fusiona dos instantáneas del almacén.
 * @param {object} local  lo que tiene este navegador
 * @param {object} remoto lo que tiene el servidor (o el otro navegador)
 * @returns {object} instantánea fusionada (sin `sesion`: cada navegador
 *                   mantiene su propia sesión iniciada)
 */
export function fusionar(local, remoto) {
  const salida = {}
  for (const c of COLECCIONES) salida[c] = union(local?.[c], remoto?.[c], MEZCLAS[c])
  salida.seq = fusionarSeq(local?.seq, remoto?.seq)
  return salida
}
