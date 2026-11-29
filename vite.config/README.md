# MascotaSegura — prototipo web

Prototipo desplegable de una red social para localizar mascotas perdidas
(publicaciones, coincidencias, contacto, notificaciones, **mini chat** y
**avisos por Telegram**).

Tecnologías: Vite + Tailwind 4 (SPA con enrutado por `#hash`, datos en
`localStorage`) y un pequeño servidor Express que sirve la aplicación ya
construida y conecta con la API de Telegram.

---

## 1. Requisitos

- Node.js 18 o superior (`node -v`).
- Una cuenta de Telegram y el bot creado con [@BotFather](https://t.me/BotFather)
  (opcional: sin él la web funciona igual, sólo faltan los avisos).

## 2. Desarrollo local

```bash
npm install
npm run build        # genera dist/
```

Terminal 1 — servidor (web + API de Telegram):

```bash
npm run dev:server
```

Terminal 2 — recarga en caliente de Vite (opcional):

```bash
npm run dev          # http://localhost:5173, /api se reenvía al servidor
```

Si sólo usas `npm run dev:server`, entra en <http://localhost:3001>.

### Variables de entorno

Copia `.env.example` y rellena, o exporta las variables en la shell:

| Variable | Obligatoria | Descripción |
| --- | --- | --- |
| `TELEGRAM_BOT_TOKEN` | sí (para avisos) | Token que da @BotFather |
| `TELEGRAM_BOT_USERNAME` | no | `@usuario` del bot; si falta se consulta con `getMe` |
| `PUBLIC_URL` | no | URL pública de la web; en local puedes dejarla vacía |
| `TELEGRAM_WEBHOOK_SECRET` | no | Secreto del webhook; si falta se genera por proceso |
| `DATA_DIR` | no | Carpeta de los vínculos (por defecto `./data`) |
| `PORT` | no | Por defecto `3001` |

> Si no hay `PUBLIC_URL` el servidor usa **sondeo directo** (`getUpdates`), así
> que el bot también funciona en local sin túnel. En producción con URL pública
> se registra el **webhook** automáticamente.

## 3. Crear el bot (una sola vez)

1. Habla con **@BotFather** → `/newbot` → sigue las instrucciones.
2. Copia el token y ponlo en `TELEGRAM_BOT_TOKEN`.
3. (Opcional) `/setcommands` del bot: `start - vincular cuenta`, `stop - desconectar`.

## 4. Cómo se vincula una cuenta y se recibe el aviso

1. Entra en la web como usuario → **Mensajes** → tarjeta **Avisos por Telegram**
   → *Conectar con Telegram*.
2. Se genera un enlace `https://t.me/<bot>?start=<CÓDIGO>` (caduca a los 10 min):
   ábrelo y pulsa **Start**. El bot responde con la confirmación.
3. A partir de ahí, **la primera vez que otra persona te contacta** recibes un
   mensaje privado con el texto y un enlace directo a la conversación.
4. `/stop` en el bot (o *Desconectar* en la web) desvincula la cuenta.

Los avisos se disparan en dos puntos:

- Formulario **Contactar** (coincidencia o publicación).
- Primer mensaje escrito en un **hilo del mini chat** (no en los siguientes,
  para no spamear).

## 5. Despliegue en Render

1. Sube el repositorio a GitHub (`.gitignore` ya excluye `node_modules`, `dist`
   y `data`).
2. En Render: **New → Blueprint** (usa el `render.yaml` incluido) o
   **New → Web Service** con:
   - Build: `npm install && npm run build`
   - Start: `npm start`
   - Health check: `/api/health`
3. Define la variable `TELEGRAM_BOT_TOKEN` en el panel (Environment → Secrets).
4. Al arrancar, el servidor registra solo el webhook en
   `https://<tu-app>.onrender.com/api/telegram/webhook`.
5. Vincula tu cuenta (paso 4) y pruébalo con otro usuario.

> Plan gratuito: `/var/data` no es persistente, así que los vínculos se
> reinician al redesplegar (hay que volver a pulsar Start). Si contratas disco,
> la sección `disk` de `render.yaml` está lista para descomentar.

## 6. API

| Método | Ruta | Descripción |
| --- | --- | --- |
| GET | `/api/telegram/estado?correo=` | ¿está vinculado el usuario? |
| POST | `/api/telegram/conectar` | genera código + enlace `t.me/…?start=` |
| POST | `/api/telegram/desconectar` | borra el vínculo |
| POST | `/api/telegram/avisar` | envía el aviso (`para`, `de`, `asunto`, `texto`, `destino`) |
| POST | `/api/telegram/webhook` | recibe los mensajes del bot (con secreto) |
| GET | `/api/health` | comprobación de vida |

El token del bot **nunca** viaja al navegador: la SPA sólo llama a `/api/…`.

## 7. Estructura

```
server.js                 servidor Express: estáticos de dist/ + API de Telegram
src/
  api.js                  cliente de esa API (nunca lanza excepciones)
  main.js                 enrutado, barra superior y contador de mensajes
  store.js                datos (localStorage), siembra y migraciones
  controllers/            ControladorChat, ControladorCoincidencias, …
  model/                  Publicacion, Coincidencia, Conversacion, Notificacion, …
  views/                  chat, coincidencias, contactar, publicacion, …
```
