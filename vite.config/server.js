/**
 * server.js — backend de MascotaSegura.
 *
 * La web es una SPA construida con Vite; este servidor hace tres cosas:
 *
 *   1. Sirve la aplicación ya construida (`dist/`) con fallback a index.html.
 *   2. Expone la API de Telegram que permite avisar por privado a una persona
 *      cada vez que alguien la contacta (formulario "Contactar" o primer
 *      mensaje del mini chat).
 *   3. Guarda el almacén compartido (`/api/db` → `data/db.json`): como la web
 *      guarda en `localStorage` (que es por navegador), sin este fichero lo
 *      que publica una persona no le aparecería a las demás.
 *
 * El token del bot NUNCA sale del servidor: la web sólo llama a /api/telegram/*.
 *
 * Variables de entorno (.env en local):
 *   TELEGRAM_BOT_TOKEN      imprescindible (la da @BotFather)
 *   TELEGRAM_BOT_USERNAME   opcional; si falta se consulta con getMe
 *   PUBLIC_URL              https://... de la web (en Render: RENDER_EXTERNAL_URL)
 *   TELEGRAM_WEBHOOK_SECRET opcional; si falta se deriva del token (estable)
 *   TELEGRAM_LOCAL          "1" para sondear el bot en local (borra el webhook)
 *   DATA_DIR                carpeta de datos (en Render: disco persistente)
 *   PORT                    puerto http (Render lo define solo)
 *
 * Arranque:  npm run build  →  npm start
 */
import express from 'express'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import { createHash, randomBytes } from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { fusionar, COLECCIONES } from './src/model/sincronizar.js'

/**
 * Carga `.env` si existe, sin dependencias y sin pisar el entorno real
 * (en Render las variables ya vienen del panel).
 */
function cargarEnv(raiz) {
  try {
    const lineas = readFileSync(path.join(raiz, '.env'), 'utf8').split(/\r?\n/)
    for (const linea of lineas) {
      if (!linea || linea.trim().startsWith('#')) continue
      const m = /^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(linea.trim())
      if (!m) continue
      const valor = m[2].replace(/^["'](.*)["']$/, '$1').trim()
      if (process.env[m[1]] === undefined) process.env[m[1]] = valor
    }
  } catch {
    /* no hay .env: se sigue con el entorno del sistema */
  }
}

const RAIZ = fileURLToPath(new URL('.', import.meta.url))
cargarEnv(RAIZ)
const DIST = path.join(RAIZ, 'dist')
const DATA_DIR = process.env.DATA_DIR || path.join(RAIZ, 'data')
const FICHERO = path.join(DATA_DIR, 'telegram.json')
const FICHERO_DB = path.join(DATA_DIR, 'db.json')

const PUERTO = Number(process.env.PORT || 3001)
const TOKEN = (process.env.TELEGRAM_BOT_TOKEN || '').trim()
const BASE_PUBLICA = (process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || '').replace(/\/+$/, '')
const URL_WEBHOOK = BASE_PUBLICA ? `${BASE_PUBLICA}/api/telegram/webhook` : ''

/**
 * Secreto que protege el webhook.
 *
 * Si no está definido en el entorno se **deriva del token**, así que es el
 * mismo en cada reinicio. Antes se generaba uno aleatorio por proceso: si el
 * webhook seguía registrado de un arranque anterior, Telegram enviaba el
 * secreto viejo y el servidor respondía 401 (el bot dejaba de funcionar).
 */
const SECRETO_WEBHOOK =
  (process.env.TELEGRAM_WEBHOOK_SECRET || '').trim() ||
  (TOKEN ? createHash('sha256').update(`mascotasegura-webhook:${TOKEN}`).digest('hex').slice(0, 32) : randomBytes(16).toString('hex'))

let nombreBot = (process.env.TELEGRAM_BOT_USERNAME || '').trim()

/* ── almacenamiento (fichero JSON; en Render usar disco persistente en DATA_DIR) ── */

const datos = { vinculos: {}, codigos: {} }

async function cargarDatos() {
  try {
    Object.assign(datos, JSON.parse(await readFile(FICHERO, 'utf8')))
  } catch {
    /* primera vez o fichero ilegible: se empieza vacío */
  }
}

async function guardarDatos() {
  try {
    await mkdir(DATA_DIR, { recursive: true })
    const temporal = `${FICHERO}.tmp`
    await writeFile(temporal, JSON.stringify(datos, null, 2))
    await rename(temporal, FICHERO)
  } catch (e) {
    console.error('[telegram] no se pudo guardar el fichero:', e.message)
  }
}

/* ── almacén compartido de la web (data/db.json) ─────────────────────────── *
 * Cada navegador guarda en `localStorage` su copia y la sube aquí; este
 * fichero guarda la **unión** de lo que todos han ido publicando, de forma
 * que lo que hace una persona le aparece a las demás. La fusión (por id, sin
 * perder mensajes ni estados más avanzados) es la misma que usa la SPA:
 * `src/model/sincronizar.js`.
 */

const db = {
  usuarios: [],
  publicaciones: [],
  coincidencias: [],
  conversaciones: [],
  notificaciones: [],
  seq: { u: 1, p: 1, c: 1, n: 1, h: 1 },
}

async function cargarDb() {
  try {
    Object.assign(db, JSON.parse(await readFile(FICHERO_DB, 'utf8')))
  } catch {
    /* primera vez: lo rellena el primer navegador que sincronice */
  }
}

async function guardarDb() {
  try {
    await mkdir(DATA_DIR, { recursive: true })
    const temporal = `${FICHERO_DB}.tmp`
    await writeFile(temporal, JSON.stringify(db, null, 2))
    await rename(temporal, FICHERO_DB)
  } catch (e) {
    console.error('[db] no se pudo guardar:', e.message)
  }
}

/** De la petición sólo se aceptan colecciones y contadores (nunca la sesión). */
function soloDatos(entrada) {
  const salida = {}
  for (const c of COLECCIONES) if (Array.isArray(entrada?.[c])) salida[c] = entrada[c]
  if (entrada?.seq && typeof entrada.seq === 'object') salida.seq = entrada.seq
  return salida
}

/* ── comunicación con la API de Telegram ── */

async function tg(metodo, cuerpo) {
  const r = await fetch(`https://api.telegram.org/bot${TOKEN}/${metodo}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo),
  })
  const j = await r.json().catch(() => null)
  if (!j?.ok) console.error(`[telegram] ${metodo} falló:`, JSON.stringify(j).slice(0, 300))
  return j
}

async function responder(chatId, texto) {
  if (!TOKEN) return
  await tg('sendMessage', { chat_id: chatId, text: texto, parse_mode: 'HTML' })
}

/** Detecta el @del bot si no se ha indicado en el entorno. */
async function resolverBot() {
  if (!TOKEN || nombreBot) return
  const r = await tg('getMe', {})
  if (r?.ok) nombreBot = r.result.username
}

/**
 * Registra y **vigila** el webhook de Telegram.
 *
 * Devuelve el modo de recepción:
 *   'webhook' → Telegram nos manda los mensajes a URL_WEBHOOK (producción).
 *   'sondeo'  → el servidor pregunta con getUpdates (local o si el registro
 *               del webhook falla).
 *   'parado'  → no se recibe nada (sin token o con un webhook ajeno).
 *
 * Puntos que antes rompían el bot y que aquí se cubren:
 *   1. Arrancar en local sin PUBLIC_URL **borraba** el webhook de producción
 *      (deleteWebhook) y los avisos dejaban de llegar hasta el siguiente
 *      reinicio en Render. Ahora no se borra nada salvo TELEGRAM_LOCAL=1.
 *   2. Si el webhook desaparece (otro proceso, un despliegue raro…),
 *      `vigilarWebhook()` lo vuelve a registrar en unos minutos.
 *   3. Si el registro falla, se comprueba el estado real: si el webhook ya
 *      apunta a nuestra URL seguimos en modo webhook; si no, sondeo o parado.
 */
async function prepararWebhook() {
  if (!TOKEN) return 'parado'

  if (!BASE_PUBLICA) {
    const actual = await consultarWebhook()
    if (actual.url && process.env.TELEGRAM_LOCAL !== '1') {
      console.warn(
        `[telegram] sin PUBLIC_URL y hay un webhook de producción activo (${actual.url}). ` +
          'No se borra para no romper los avisos de la web. ' +
          'Para probar el bot en local: TELEGRAM_LOCAL=1 npm run dev:server',
      )
      return 'parado'
    }
    if (actual.url) await tg('deleteWebhook', { drop_pending_updates: true })
    console.log('[telegram] sin PUBLIC_URL: se usará sondeo directo (getUpdates).')
    return 'sondeo'
  }

  const ok = await registrarWebhook()
  if (ok) {
    console.log(`[telegram] webhook activo en ${URL_WEBHOOK}`)
    return 'webhook'
  }
  const actual = await consultarWebhook()
  if (actual.url === URL_WEBHOOK) {
    console.log(`[telegram] webhook ya registrado en ${URL_WEBHOOK}`)
    return 'webhook'
  }
  if (actual.url) {
    console.error(
      `[telegram] hay un webhook ajeno en ${actual.url}: no se puede registrar el nuestro ni sondear. ` +
        'Bórralo con «deleteWebhook» o desde @BotFather.',
    )
    return 'parado'
  }
  console.warn('[telegram] no se pudo registrar el webhook: se intentará con sondeo directo (getUpdates).')
  return 'sondeo'
}

/** Último estado conocido del webhook en Telegram (lo consulta /api/health). */
let estadoWebhook = { url: '', revision: 0, error: '' }

/** Pregunta a Telegram por el webhook y guarda el resultado (con caché). */
async function consultarWebhook({ forzar = false } = {}) {
  if (!TOKEN) return estadoWebhook
  if (!forzar && estadoWebhook.revision && Date.now() - estadoWebhook.revision < 60_000) return estadoWebhook
  try {
    const j = await tg('getWebhookInfo', {})
    if (j?.ok) {
      estadoWebhook = {
        url: j.result.url || '',
        revision: Date.now(),
        error: j.result.last_error_message || '',
      }
    }
  } catch (e) {
    console.error('[telegram] getWebhookInfo:', e.message)
  }
  return estadoWebhook
}

/** Registra (o corrige) el webhook apuntando a nuestra URL pública. */
async function registrarWebhook() {
  if (!URL_WEBHOOK) return false
  try {
    const r = await tg('setWebhook', {
      url: URL_WEBHOOK,
      secret_token: SECRETO_WEBHOOK,
      allowed_updates: ['message'],
    })
    await consultarWebhook({ forzar: true })
    return !!r?.ok
  } catch (e) {
    console.error('[telegram] setWebhook:', e.message)
    return false
  }
}

/**
 * Cada 5 minutos comprueba que el webhook siga apuntando a nuestra URL y lo
 * vuelve a registrar si alguien lo ha borrado o apunta a otra parte.
 */
function vigilarWebhook(modo) {
  if (modo !== 'webhook') return
  setInterval(async () => {
    try {
      const actual = await consultarWebhook({ forzar: true })
      if (actual.url === URL_WEBHOOK) return
      console.warn(`[telegram] el webhook apuntaba a "${actual.url || '(ninguno)'}": se vuelve a registrar.`)
      const ok = await registrarWebhook()
      if (ok) console.log(`[telegram] webhook restaurado en ${URL_WEBHOOK}`)
      else console.error('[telegram] no se pudo restaurar el webhook.')
    } catch (e) {
      console.error('[telegram] revisión del webhook:', e.message)
    }
  }, 5 * 60_000).unref?.()
}

/* ── reglas de negocio ── */

/** Crea (o reutiliza) el código de vinculación de un usuario. */
async function crearCodigo(correo) {
  const pendiente = Object.entries(datos.codigos).find(([, v]) => v.correo === correo && Date.now() - v.creado < 10 * 60_000)
  const codigo = pendiente ? pendiente[0] : randomBytes(4).toString('hex').toUpperCase()
  datos.codigos[codigo] = { correo, creado: Date.now() }
  await guardarDatos()
  return codigo
}

function vinculo(correo) {
  return datos.vinculos[correo] || null
}

/** Enlaza el chat de Telegram que ha escrito /start <código> con el usuario. */
async function vincular(codigo, chatId, quien) {
  const pendiente = datos.codigos[codigo]
  if (!pendiente) return false
  // un chat sólo puede pertenecer a un usuario y un usuario a un chat
  for (const [correo, v] of Object.entries(datos.vinculos)) {
    if (v.chatId === chatId || correo === pendiente.correo) delete datos.vinculos[correo]
  }
  datos.vinculos[pendiente.correo] = {
    chatId,
    nombre: quien.nombre || '',
    usuario: quien.usuario || '',
    desde: new Date().toISOString(),
  }
  delete datos.codigos[codigo]
  await guardarDatos()
  return true
}

/** Cuerpo del aviso que recibe la otra persona por privado. */
function mensajeAviso({ de, asunto, texto, enlace }) {
  return [
    '<b>MascotaSegura</b> · nuevo contacto',
    '',
    `<b>${esc(de)}</b> te ha contactado${asunto ? ` sobre <b>${esc(asunto)}</b>` : ''}.`,
    '',
    `«${esc(cortar(texto, 400))}»`,
    '',
    enlace ? `<a href="${esc(enlace)}">Abrir el chat en la web</a>` : 'Entra en la web para responderle.',
  ].join('\n')
}

/** Escapa texto para el modo HTML de Telegram (sin literales de entidad). */
const AMP = String.fromCharCode(38)
const ent = (nombre) => `${AMP}${nombre};`
const esc = (s) =>
  String(s ?? '')
    .replaceAll(AMP, ent('amp'))
    .replaceAll('<', ent('lt'))
    .replaceAll('>', ent('gt'))
    .replaceAll('"', ent('quot'))
    .replaceAll("'", ent('#39'))
const cortar = (s, n) => (String(s ?? '').length > n ? `${String(s).slice(0, n - 1)}…` : String(s ?? ''))
const esCorreo = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || ''))

/* ── limitación sencilla de abuso (el endpoint es público) ── */

const intentos = new Map()
function limitado(clave, max, ventanaMs = 60 * 60_000) {
  const ahora = Date.now()
  const lista = (intentos.get(clave) || []).filter((t) => ahora - t < ventanaMs)
  if (lista.length >= max) {
    intentos.set(clave, lista)
    return true
  }
  lista.push(ahora)
  intentos.set(clave, lista)
  return false
}

/* ── servidor ── */

const app = express()
app.disable('x-powered-by')
app.set('trust proxy', 1) // Render/NGINX delante: IP real para limitar abusos
// /api/db sube instantáneas completas del almacén: necesita más límite que
// el resto de peticiones, así que se parsera antes que el global.
app.use('/api/db', express.json({ limit: '2mb' }))
app.use(express.json({ limit: '32kb' }))

const api = express.Router()

/** Estado de la conexión del usuario con el bot. */
api.get('/telegram/estado', (req, res) => {
  const correo = String(req.query.correo || '').toLowerCase()
  if (!esCorreo(correo)) return res.status(400).json({ error: 'correo no válido' })
  res.json({ conectado: !!TOKEN && !!vinculo(correo), bot: nombreBot || null, disponible: !!TOKEN && !!nombreBot })
})

/** Devuelve el enlace t.me/<bot>?start=<código> para vincular la cuenta. */
api.post('/telegram/conectar', async (req, res) => {
  const correo = String(req.body?.correo || '').toLowerCase()
  if (!esCorreo(correo)) return res.status(400).json({ error: 'correo no válido' })
  if (!TOKEN) return res.status(503).json({ disponible: false, error: 'TELEGRAM_BOT_TOKEN no configurado' })
  if (!nombreBot) return res.status(503).json({ disponible: false, error: 'no se pudo identificar al bot' })
  if (limitado(`codigo:${req.ip}`, 20)) return res.status(429).json({ error: 'demasiadas peticiones' })
  if (vinculo(correo)) return res.json({ conectado: true, bot: nombreBot })

  const codigo = await crearCodigo(correo)
  res.json({
    conectado: false,
    bot: nombreBot,
    codigo,
    enlace: `https://t.me/${nombreBot}?start=${codigo}`,
    caduca: '10 minutos',
  })
})

/** Desvincula la cuenta de Telegram del usuario. */
api.post('/telegram/desconectar', async (req, res) => {
  const correo = String(req.body?.correo || '').toLowerCase()
  if (!esCorreo(correo)) return res.status(400).json({ error: 'correo no válido' })
  delete datos.vinculos[correo]
  await guardarDatos()
  res.json({ conectado: false })
})

/**
 * Aviso de contacto: { para, de, asunto, texto, destino }.
 * Responde siempre 200 con { enviado, motivo } salvo petición mal formada.
 */
api.post('/telegram/avisar', async (req, res) => {
  const b = req.body || {}
  const para = String(b.para || '').toLowerCase()
  const de = cortar(b.de, 60)
  const asunto = cortar(b.asunto, 80)
  const texto = cortar(b.texto, 500)
  const destino = typeof b.destino === 'string' ? b.destino : ''

  if (!esCorreo(para) || !de || !texto) return res.status(400).json({ enviado: false, motivo: 'petición no válida' })
  if (para === String(b.de || '').toLowerCase()) return res.json({ enviado: false, motivo: 'mismo_remitente' })
  if (!TOKEN) return res.json({ enviado: false, motivo: 'no_configurado' })
  if (limitado(`aviso:${req.ip}`, 60) || limitado(`aviso-chat:${para}`, 20)) {
    return res.status(429).json({ enviado: false, motivo: 'limite' })
  }

  const v = vinculo(para)
  if (!v) return res.json({ enviado: false, motivo: 'no_vinculado' })

  let enlace = ''
  if (destino.startsWith('#')) {
    const base = BASE_PUBLICA || req.get('origin') || ''
    if (base) enlace = `${base}/${destino}`
  } else if (/^https:\/\//.test(destino)) {
    enlace = destino
  }

  const r = await tg('sendMessage', {
    chat_id: v.chatId,
    text: mensajeAviso({ de, asunto, texto, enlace }),
    parse_mode: 'HTML',
    disable_web_page_preview: true,
  })
  res.json({ enviado: !!r?.ok, motivo: r?.ok ? 'entregado' : 'telegram_error' })
})

/**
 * Procesa un mensaje recibido del bot: /start <código>, /stop o saludo.
 * Lo usan tanto el webhook como el sondeo directo.
 */
async function procesarMensaje(m) {
  if (!m?.chat?.id || typeof m.text !== 'string') return

  const chatId = m.chat.id
  const partes = m.text.trim().split(/\s+/)
  const comando = (partes[0] || '').split('@')[0]
  const argumento = partes.slice(1).join(' ')

  if (comando === '/start' && argumento) {
    const ok = await vincular(argumento.toUpperCase().trim(), chatId, {
      nombre: [m.from?.first_name, m.from?.last_name].filter(Boolean).join(' '),
      usuario: m.from?.username || '',
    })
    await responder(
      chatId,
      ok
        ? '<b>¡Cuenta conectada!</b>\n\nRecibirás un aviso por aquí cada vez que alguien te contacte en MascotaSegura.'
        : 'Ese código no es válido o ha caducado. Pide uno nuevo desde la web (Mensajes → Conectar con Telegram).',
    )
  } else if (comando === '/stop') {
    const borrado = Object.entries(datos.vinculos).find(([, v]) => v.chatId === chatId)
    if (borrado) delete datos.vinculos[borrado[0]]
    await guardarDatos()
    await responder(chatId, 'Cuenta desconectada: ya no recibirás avisos.')
  } else {
    await responder(
      chatId,
      'Soy el bot de <b>MascotaSegura</b>.\n\nPara vincular tu cuenta, pulsa el botón «Conectar con Telegram» de la web y luego «Start» aquí. También puedes usar <b>/stop</b> para desconectarte.',
    )
  }
}

/** Webhook de Telegram: recibe /start <código> y /stop. */
api.post('/telegram/webhook', async (req, res) => {
  if (req.get('x-telegram-bot-api-secret-token') !== SECRETO_WEBHOOK) return res.status(401).end()
  try {
    await procesarMensaje(req.body?.message)
  } catch (e) {
    console.error('[telegram] webhook:', e.message)
  }
  res.sendStatus(200)
})

/**
 * Salud del servicio (la usa Render como healthCheck y la consulta la web).
 * Además de responder 200, indica si el webhook de Telegram **realmente**
 * apunta a esta URL: antes devolvía `!!BASE_PUBLICA`, que parecía correcto
 * aunque Telegram no estuviera enviando nada.
 */
api.get('/health', async (_req, res) => {
  const actual = await consultarWebhook()
  res.json({
    ok: true,
    telegram: !!TOKEN,
    bot: nombreBot || null,
    webhook: !!(TOKEN && URL_WEBHOOK && actual.url === URL_WEBHOOK),
    webhookUrl: actual.url || null,
    webhookError: actual.error || null,
    revisado: actual.revision ? new Date(actual.revision).toISOString() : null,
    publicaciones: db.publicaciones.length,
    usuarios: db.usuarios.length,
  })
})

/* ── almacén compartido: GET descarga, POST fusiona y guarda ────────────── */

api.get('/db', (_req, res) => {
  const vacio = COLECCIONES.every((c) => db[c].length === 0)
  // sin datos todavía el cliente conserva su semilla de demostración
  res.set('Cache-Control', 'no-store').json({ ok: true, datos: vacio ? null : db })
})

api.post('/db', async (req, res) => {
  const entrada = soloDatos(req.body)
  if (Object.keys(entrada).length === 0) return res.status(400).json({ ok: false, motivo: 'petición no válida' })
  const antes = JSON.stringify(db)
  Object.assign(db, fusionar(db, entrada))
  await guardarDb()
  res.set('Cache-Control', 'no-store').json({ ok: true, datos: db, cambios: JSON.stringify(db) !== antes })
})

app.use('/api', api)

/** Estáticos de la aplicación construida. */
app.use(
  express.static(DIST, {
    setHeaders: (res, archivo) => {
      if (archivo.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache')
    },
  }),
)

/** SPA fallback: cualquier GET que no sea /api sirve index.html. */
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api/')) return next()
  res.sendFile(path.join(DIST, 'index.html'), (e) => {
    if (e) res.status(500).send('Falta la aplicación construida: ejecuta «npm run build» y vuelve a arrancar.')
  })
})

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error('[http]', err.message)
  res.status(400).json({ error: 'petición no válida' })
})

/**
 * Sondéo directo de Telegram (getUpdates) para local: cuando no hay URL
 * pública no se puede recibir el webhook, así que el servidor pregunta él.
 * En cuanto hay webhook (despliegue) esto no se usa.
 */
let offset = 0
let sondeando = false

async function sondearPaso() {
  const j = await tg('getUpdates', { offset, timeout: 25, allowed_updates: ['message'] })
  if (!j?.ok) {
    // 409: hay un webhook activo y Telegram no deja sondear. No tiene sentido
    // seguir reintentando cada 5 s.
    if (String(j?.description || '').includes('Conflict')) throw new Error('CONFLICTO_WEBHOOK')
    throw new Error('getUpdates no respondió')
  }
  for (const act of j.result || []) {
    offset = act.update_id + 1
    if (act.message) {
      try {
        await procesarMensaje(act.message)
      } catch (e) {
        console.error('[telegram] sondeo:', e.message)
      }
    }
  }
}

function iniciarSondeo() {
  if (sondeando) return
  sondeando = true
  ;(async () => {
    while (sondeando) {
      try {
        await sondearPaso()
      } catch (e) {
        if (e.message === 'CONFLICTO_WEBHOOK') {
          sondeando = false
          console.error('[telegram] hay un webhook activo en Telegram: no se puede sondear. Deja el webhook o bórralo.')
          return
        }
        console.error('[telegram]', e.message, '— se reintenta en 5 s')
        await new Promise((r) => setTimeout(r, 5000))
      }
    }
  })()
}

cargarDatos()
  .then(() => cargarDb())
  .then(() => resolverBot())
  .then(() => prepararWebhook())
  .then((modo) => {
    vigilarWebhook(modo)
    app.listen(PUERTO, () => {
      console.log(`MascotaSegura escuchando en http://localhost:${PUERTO}`)
      if (!TOKEN) console.log('[telegram] sin TELEGRAM_BOT_TOKEN: los avisos por Telegram están desactivados.')
      else console.log(`[telegram] bot @${nombreBot || '(desconocido)'} listo.`)
      if (modo === 'webhook') console.log('[telegram] avisos por webhook activos.')
      else if (modo === 'sondeo') {
        console.log('[telegram] modo sondeo (getUpdates). En producción define PUBLIC_URL.')
        iniciarSondeo()
      } else if (TOKEN) console.log('[telegram] sin recepción de mensajes: revisa PUBLIC_URL o TELEGRAM_LOCAL.')
    })
  })
  .catch((e) => {
    console.error('No se pudo arrancar el servidor:', e)
    process.exit(1)
  })
