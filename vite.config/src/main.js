import "./style.css";
import { store } from "./store.js";
import { ControladorRegistro } from "./controllers/ControladorRegistro.js";
import { renderInicio } from "./views/inicio.js";
import { renderRegistro } from "./views/registro.js";
import { renderPublicar } from "./views/publicar.js";
import { renderCoincidencias } from "./views/coincidencias.js";
import { renderContactar } from "./views/contactar.js";
import { renderHistorial } from "./views/historial.js";
import { renderNotificaciones } from "./views/notificaciones.js";
import { renderPublicacion } from "./views/publicacion.js";
import { renderChat } from "./views/chat.js";
import { esc } from "./ui.js";
import { icono } from "./iconos.js";

const app = document.getElementById("app");
const ctrlRegistro = new ControladorRegistro();

const RUTAS = [
  { hash: /^#?\/?$/, vista: () => renderInicio() },
  { hash: /^#\/registro$/, vista: () => renderRegistro() },
  {
    hash: /^#\/registro\/(\w+)$/,
    vista: (m) => renderRegistro({ escenario: m[1] }),
  },
  { hash: /^#\/entrar$/, vista: () => renderRegistro({ modo: "entrar" }) },
  { hash: /^#\/publicar$/, vista: () => renderPublicar() },
  {
    hash: /^#\/publicar\/(\w+)$/,
    vista: (m) => renderPublicar({ escenario: m[1] }),
  },
  { hash: /^#\/coincidencias$/, vista: () => renderCoincidencias() },
  {
    hash: /^#\/coincidencias\/(\w+)(\/detalle)?$/,
    vista: (m) => renderCoincidencias({ pre: m[1], detalle: !!m[2] }),
  },
  {
    hash: /^#\/contactar\/(\w+)(?:\/(\w+))?$/,
    vista: (m) => renderContactar(m[1], m[2]),
  },
  { hash: /^#\/historial$/, vista: () => renderHistorial() },
  {
    hash: /^#\/historial\/recuperar\/(\w+)$/,
    vista: (m) => renderHistorial({ confirmar: m[1] }),
  },
  { hash: /^#\/notificaciones$/, vista: () => renderNotificaciones() },
  { hash: /^#\/publicacion\/(\w+)$/, vista: (m) => renderPublicacion(m[1]) },
  { hash: /^#\/chat$/, vista: () => renderChat() },
  { hash: /^#\/chat\/([\w-]+)$/, vista: (m) => renderChat(m[1]) },
];

/** Rutas que exigen sesión iniciada. */
const PRIVADAS = [
  "#/publicar",
  "#/coincidencias",
  "#/historial",
  "#/notificaciones",
  "#/contactar",
  "#/chat",
];

function navbar() {
  const u = store.current();
  const noLeidas = u ? store.noLeidas(u.correo) : 0;
  const noMensajes = u ? store.noLeidosChat(u.correo) : 0;
  const activo = (h) =>
    (
      h === "#/"
        ? !location.hash || location.hash === "#/"
        : location.hash === h || location.hash.startsWith(`${h}/`)
    )
      ? "text-violet-700 bg-violet-50"
      : "text-slate-600 hover:text-violet-700 hover:bg-violet-50";
  const enlaces = [
    ["#/ ", "Inicio"],
    ["#/coincidencias", "Ver coincidencias"],
    ["#/publicar", "Publicar"],
    ["#/historial", "Historial"],
    ["#/chat", "Mensajes"],
  ];
  return `
  <nav class="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur">
    <div class="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
      <a href="#/" class="flex items-center gap-2 text-lg font-black tracking-tight text-slate-900">
        <span class="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-sm">${icono("huella", "h-5 w-5")}</span>
        MascotaSegura
      </a>
      <div class="ml-2 hidden gap-1 md:flex">
        ${enlaces
          .map(
            ([h, t]) =>
              `<a href="${h.trim()}" class="rounded-xl px-3 py-2 text-sm font-semibold transition ${activo(h.trim())}">${t}</a>`,
          )
          .join("")}
      </div>
      <div class="ml-auto flex items-center gap-2">
        <a href="#/chat" class="relative rounded-xl p-2 transition ${noMensajes > 0 ? "text-violet-700 bg-violet-50" : "text-slate-600 hover:bg-violet-50"}" title="Mensajes" aria-label="Mensajes">
          ${icono("chat", "h-6 w-6")}
          ${noMensajes > 0 ? `<span data-badge class="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">${noMensajes}</span>` : ""}
        </a>
        <a href="#/notificaciones" class="relative rounded-xl p-2 text-slate-600 transition hover:bg-violet-50" title="Notificaciones" aria-label="Notificaciones">
          ${icono("campana", "h-6 w-6")}
          ${noLeidas > 0 ? `<span class="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">${noLeidas}</span>` : ""}
        </a>
        ${
          u
            ? `<span class="hidden text-sm font-semibold text-slate-600 sm:inline">Hola, ${esc(u.nombre)}</span>
               <button id="btn-salir" class="rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-50">Salir</button>`
            : `<a href="#/entrar" class="rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-50">Entrar</a>
               <a href="#/registro" class="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:from-violet-500 hover:to-indigo-500">Registrarse</a>`
        }
      </div>
    </div>
  </nav>`;
}

function footer() {
  const compartido = store.estadoSincro === "compartido";
  return `
  <footer class="mt-12 border-t border-slate-200 bg-white/70">
    <div class="mx-auto max-w-6xl px-4 py-6 text-center text-sm text-slate-400">
    <a href="/presentacion/" target="_blank" rel="noopener">Presentación</a>
      <p class="flex flex-wrap items-center justify-center gap-1.5">
        <span class="inline-block h-2 w-2 rounded-full ${compartido ? "bg-emerald-500" : "bg-slate-300"}" aria-hidden="true"></span>
        ${
          compartido
            ? "Datos compartidos: lo que publiques aquí lo verán las demás personas."
            : "Sin conexión con el servidor: de momento los datos sólo se ven en este navegador (se reintentará solo)."
        }
      </p>
      <p class="mt-2">MascotaSegura · prototipo web de la práctica voluntaria · FIS 2026/2027 · Grupo 4</p>
    </div>
  </footer>`;
}

function render() {
  const hash = location.hash || "#/";
  const ruta = RUTAS.find((r) => r.hash.test(hash));
  const privada = PRIVADAS.some((p) => hash.startsWith(p));

  // los diálogos abiertos (detalle de coincidencia) se cierran al cambiar de vista
  document.querySelectorAll("body > [data-modal]").forEach((el) => el.remove());

  if (privada && !store.current()) {
    location.hash = "#/entrar";
    return;
  }

  app.innerHTML =
    navbar() +
    (ruta ? ruta.vista(hash.match(ruta.hash)) : renderInicio()) +
    footer();

  document.getElementById("btn-salir")?.addEventListener("click", () => {
    ctrlRegistro.cerrarSesion();
    location.hash = "#/";
    render();
  });

  // cada vista engancha sus propios eventos
  window.__vistaActual?.(app);
}

window.addEventListener("hashchange", render);
store.load();
render();

/**
 * Sincronización con el servidor.
 *
 * `localStorage` es por navegador, así que sin esta capa lo que publica una
 * persona no le aparece a las demás. Se descarga al arrancar y cada 20 s; si
 * hay cambios se vuelve a pintar la vista (salvo que se esté escribiendo en
 * un campo, para no borrar lo que se está tecleando).
 */
async function sincronizar({ repintar = true } = {}) {
  const estadoAntes = store.estadoSincro;
  const cambios = await store.sincronizar();
  const cambioEstado = store.estadoSincro !== estadoAntes;
  if (!repintar || !(cambios || cambioEstado)) return;
  const tag = document.activeElement?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA") return;
  render();
}

sincronizar();
setInterval(() => sincronizar(), 20000);
