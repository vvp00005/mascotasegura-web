/**
 * api.js — cliente de la API del backend.
 *
 * Dos bloques:
 *   - `/api/telegram/*`: avisos y vinculación con el bot.
 *   - `/api/db`: sincronización del almacén (lo que publica una persona le
 *     aparece a las demás, porque el servidor guarda en `data/db.json`).
 *
 * La SPA funciona igual en local (localStorage) si el backend no está: cada
 * función resuelve con `{ enviado, motivo }` o `null` y nunca lanza
 * excepciones, de forma que la notificación y la sincronización son "mejora
 * esfuerzo" y no rompen el flujo.
 */

const RUTA = '/api/telegram'
const DB = '/api/db'

/**
 * Descarga la instantánea compartida del servidor.
 *
 * Es lo que hace que una publicación hecha por una persona le aparezca a las
 * demás: el servidor guarda en `data/db.json` lo que todos han ido subiendo.
 *
 * @returns {Promise<object|null>} instantánea (puede estar vacía: el servidor
 *   acaba de arrancar) o `null` si no hay servidor (modo local).
 */
export async function descargarDatos() {
  try {
    const r = await fetch(DB, { headers: { Accept: 'application/json' } })
    if (!r.ok) return null
    const j = await r.json().catch(() => null)
    if (!j || !j.ok) return null
    // `datos: null` = el servidor está vacío (en Render el disco se vacía en
    // cada despliegue). Se devuelve {} para que la web lo repueble.
    return j.datos || {}
  } catch {
    return null
  }
}

/**
 * Sube la instantánea local; el servidor la fusiona con la suya y la guarda.
 * @param {object} snapshot colecciones del almacén (sin sesión)
 * @returns {Promise<boolean>} true si el servidor la ha aceptado
 */
export async function subirDatos(snapshot) {
  try {
    const r = await fetch(DB, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(snapshot),
    })
    const j = await r.json().catch(() => null)
    return !!j?.ok
  } catch {
    return false
  }
}

/**
 * Consulta el estado de la vinculación del usuario con el bot.
 * @returns {Promise<{conectado:boolean, bot:string|null, disponible:boolean}>}
 */
export async function estadoTelegram(correo) {
  try {
    const r = await fetch(`${RUTA}/estado?correo=${encodeURIComponent(correo)}`, {
      headers: { Accept: 'application/json' },
    })
    if (!r.ok) return { conectado: false, bot: null, disponible: false }
    return await r.json()
  } catch {
    return { conectado: false, bot: null, disponible: false }
  }
}

/**
 * Pide un código de vinculación (o el estado si ya estaba conectado).
 * @returns {Promise<{conectado:boolean, bot?:string, codigo?:string, enlace?:string, error?:string}>}
 */
export async function pedirConexion(correo) {
  try {
    const r = await fetch(`${RUTA}/conectar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ correo }),
    })
    return await r.json().catch(() => ({ error: 'respuesta no válida' }))
  } catch {
    return { error: 'sin conexión con el servidor' }
  }
}

/** Desvincula la cuenta de Telegram del usuario. */
export async function desconectarTelegram(correo) {
  try {
    const r = await fetch(`${RUTA}/desconectar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ correo }),
    })
    return await r.json().catch(() => ({ conectado: false }))
  } catch {
    return { conectado: false }
  }
}

/**
 * Avisa por Telegram a la persona contactada.
 *
 * @param {object} aviso
 * @param {string} aviso.para    correo del destinatario
 * @param {string} aviso.de      nombre visible del remitente
 * @param {string} [aviso.asunto] asunto (p. ej. nombre de la mascota)
 * @param {string} aviso.texto   cuerpo del mensaje
 * @param {string} [aviso.destino] hash de la web (p. ej. '#/chat/c1')
 * @returns {Promise<{enviado:boolean, motivo:string}>}
 */
export async function avisar({ para, de, asunto = '', texto, destino = '' }) {
  try {
    const r = await fetch(`${RUTA}/avisar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ para, de, asunto, texto, destino }),
    })
    const j = await r.json().catch(() => null)
    return { enviado: !!j?.enviado, motivo: j?.motivo || (r.ok ? 'desconocido' : 'error_http') }
  } catch {
    return { enviado: false, motivo: 'sin_servidor' }
  }
}
