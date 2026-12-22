import { DISHES, DISH_KINDS, OVEN_START_PROGRAMS, PROGRAMS, TIMER_PRESETS } from "./cuisine-data.js";
import { paintHouseMap, renderHouseMap } from "./carte.js";

const NS = "http://www.w3.org/2000/svg";
const $ = (id) => document.getElementById(id);

const ICONS = {
  map: [
    ["path", { d: "M3.5 6.5 9 4l6 2.5 5.5-2.5v13.5L15 20l-6-2.5-5.5 2.5z" }],
    ["path", { d: "M9 4v13.5M15 6.5V20" }],
  ],
  timer: [
    ["circle", { cx: "12", cy: "13.5", r: "7" }],
    ["path", { d: "M12 10v3.5l2.3 1.6M9.5 3.5h5M12 3.5v3" }],
  ],
  book: [
    ["path", { d: "M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z" }],
    ["path", { d: "M5 19.5A1.5 1.5 0 0 0 6.5 21H19M9 7.5h6" }],
  ],
  drop: [["path", { d: "M12 3.8c3 3.6 5.5 6.6 5.5 9.7a5.5 5.5 0 0 1-11 0c0-3.1 2.5-6.1 5.5-9.7z" }]],
  wind: [["path", { d: "M3.5 9h10a2.5 2.5 0 1 0-2.5-2.5M3.5 13h14a2.5 2.5 0 1 1-2.5 2.5M3.5 17h6" }]],
  both: [
    ["path", { d: "M8 4.5c2 2.4 3.6 4.4 3.6 6.4a3.6 3.6 0 0 1-7.2 0c0-2 1.6-4 3.6-6.4z" }],
    ["path", { d: "M13 13h6a2 2 0 1 0-2-2M13 17h8" }],
  ],
  chevron: [["path", { d: "m9.5 6 6 6-6 6" }]],
  home: [
    ["path", { d: "M4 11.2 12 4.5l8 6.7" }],
    ["path", { d: "M7.5 10.4V20h9V10.4" }],
  ],
  rooms: [
    ["rect", { x: "3.5", y: "3.5", width: "7", height: "7", rx: "2" }],
    ["rect", { x: "13.5", y: "3.5", width: "7", height: "7", rx: "2" }],
    ["rect", { x: "3.5", y: "13.5", width: "7", height: "7", rx: "2" }],
    ["rect", { x: "13.5", y: "13.5", width: "7", height: "7", rx: "2" }],
  ],
  thermo: [
    ["path", { d: "M10 14.2V6.2a2 2 0 1 1 4 0v8a3.2 3.2 0 1 1-4 0z" }],
    ["circle", { cx: "12", cy: "16.6", r: "1.1", fill: "currentColor", stroke: "none" }],
  ],
  flame: [["path", { d: "M12 3.5c.6 3-2.8 4.6-2.8 8a2.8 2.8 0 0 0 5.6 0c0-1.2-.5-2-1-2.7 2.4.8 4.2 3.2 4.2 5.7a6 6 0 0 1-12 0c0-4.6 4.4-6.4 6-11z" }]],
  sun: [
    ["circle", { cx: "12", cy: "12", r: "3.2" }],
    ["path", { d: "M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18" }],
  ],
  moon: [["path", { d: "M16 3.4A7.6 7.6 0 1 0 20.8 14 6 6 0 0 1 16 3.4z" }]],
  calendar: [
    ["rect", { x: "4", y: "5", width: "16", height: "15", rx: "2" }],
    ["path", { d: "M8 3.5V7M16 3.5V7M4 10h16" }],
  ],
  refresh: [
    ["path", { d: "M19 12a7 7 0 1 1-2.1-5" }],
    ["path", { d: "M19 4.5V8h-3.5" }],
  ],
  tv: [
    ["rect", { x: "3", y: "5", width: "18", height: "12", rx: "2" }],
    ["path", { d: "M8 21h8M12 17v4" }],
  ],
  oven: [
    ["rect", { x: "3.5", y: "3.5", width: "17", height: "17", rx: "2" }],
    ["path", { d: "M3.5 8.5h17" }],
    ["path", { d: "M8 14.2c.6-1.1 1.3-1.1 2 0s1.4 1.1 2 0 1.4-1.1 2 0 1.3 1.1 2 0" }],
  ],
  vacuum: [
    ["circle", { cx: "12", cy: "12", r: "7.5" }],
    ["circle", { cx: "12", cy: "12", r: "2.2" }],
  ],
  bulb: [
    ["path", { d: "M9 18h6M10 21h4" }],
    ["path", { d: "M8.2 14a3.8 3.8 0 1 1 7.6 0c0 1.5-.9 2.2-1.5 3h-4.6c-.6-.8-1.5-1.5-1.5-3z" }],
  ],
  lock: [
    ["rect", { x: "5", y: "11", width: "14", height: "9", rx: "2" }],
    ["path", { d: "M8 11V8a4 4 0 0 1 8 0v3" }],
  ],
  tune: [["path", { d: "M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4" }]],
  power: [
    ["path", { d: "M12 3.5v8" }],
    ["path", { d: "M7 6.5a7 7 0 1 0 10 0" }],
  ],
  plug: [
    ["path", { d: "M9 3.5v4M15 3.5v4" }],
    ["path", { d: "M6.5 7.5h11v3a5.5 5.5 0 0 1-11 0z" }],
    ["path", { d: "M12 16v4.5" }],
  ],
  play: [["path", { d: "M8 5.5v13l10.5-6.5z" }]],
  pause: [["path", { d: "M8.5 5.5v13M15.5 5.5v13" }]],
  playpause: [["path", { d: "M5 6v12l7.5-6zM15 6v12M19 6v12" }]],
  next: [["path", { d: "M6 6v12l8.5-6zM18 6v12" }]],
  prev: [["path", { d: "M18 6v12L9.5 12zM6 6v12" }]],
  volume: [
    ["path", { d: "M4 9.5h3.5L12 5.5v13l-4.5-4H4z" }],
    ["path", { d: "M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" }],
  ],
  mute: [
    ["path", { d: "M4 9.5h3.5L12 5.5v13l-4.5-4H4z" }],
    ["path", { d: "M16 9.5l5 5M21 9.5l-5 5" }],
  ],
  minus: [["path", { d: "M5 12h14" }]],
  plus: [["path", { d: "M5 12h14M12 5v14" }]],
  dock: [
    ["path", { d: "M4 11.2 12 4.5l8 6.7" }],
    ["path", { d: "M9 20v-5h6v5" }],
  ],
  stop: [["rect", { x: "6.5", y: "6.5", width: "11", height: "11", rx: "2" }]],
  locate: [
    ["circle", { cx: "12", cy: "12", r: "3" }],
    ["path", { d: "M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3" }],
  ],
  up: [["path", { d: "M6 15l6-6 6 6" }]],
  down: [["path", { d: "M6 9l6 6 6-6" }]],
  blinds: [
    ["path", { d: "M4 4.5h16M5 8h14M5 11.5h14M5 15h14" }],
    ["path", { d: "M12 15v4.5" }],
  ],
  fan: [
    ["circle", { cx: "12", cy: "12", r: "1.6" }],
    ["path", { d: "M12 10.4C11 6 13 3.8 15.4 4.6c2 .7 1.4 4.2-3.4 5.8zM13.6 12c4.4-1 6.6 1 5.8 3.4-.7 2-4.2 1.4-5.8-3.4zM12 13.6c1 4.4-1 6.6-3.4 5.8-2-.7-1.4-4.2 3.4-5.8zM10.4 12C6 13 3.8 11 4.6 8.6c.7-2 4.2-1.4 5.8 3.4z" }],
  ],
  sparkle: [["path", { d: "M12 3.5l1.8 5.2 5.2 1.8-5.2 1.8L12 17.5l-1.8-5.2L5 10.5l5.2-1.8zM18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" }]],
  tap: [
    ["circle", { cx: "12", cy: "12", r: "7.5" }],
    ["circle", { cx: "12", cy: "12", r: "3", fill: "currentColor", stroke: "none" }],
  ],
  dots: [
    ["circle", { cx: "6", cy: "12", r: "1.6", fill: "currentColor", stroke: "none" }],
    ["circle", { cx: "12", cy: "12", r: "1.6", fill: "currentColor", stroke: "none" }],
    ["circle", { cx: "18", cy: "12", r: "1.6", fill: "currentColor", stroke: "none" }],
  ],
  close: [["path", { d: "M6 6l12 12M18 6 6 18" }]],
  gauge: [
    ["path", { d: "M4.5 16.5a8 8 0 1 1 15 0" }],
    ["path", { d: "M12 12.5l3.5-3.5" }],
  ],
  drops: [
    ["path", { d: "M8 5.2c1.6 1.9 2.9 3.5 2.9 5.1a2.9 2.9 0 0 1-5.8 0c0-1.6 1.3-3.2 2.9-5.1z" }],
    ["path", { d: "M16 9.2c1.6 1.9 2.9 3.5 2.9 5.1a2.9 2.9 0 0 1-5.8 0c0-1.6 1.3-3.2 2.9-5.1z" }],
  ],
  cycle1: [
    ["circle", { cx: "12", cy: "12", r: "7.2" }],
    ["circle", { cx: "12", cy: "12", r: "2.2", fill: "currentColor", stroke: "none" }],
  ],
  cycle2: [
    ["circle", { cx: "8.5", cy: "12", r: "4.2" }],
    ["circle", { cx: "15.5", cy: "12", r: "4.2" }],
  ],
  cycle3: [
    ["circle", { cx: "7", cy: "12", r: "3.4" }],
    ["circle", { cx: "12", cy: "12", r: "3.4" }],
    ["circle", { cx: "17", cy: "12", r: "3.4" }],
  ],
  path_fast: [
    ["path", { d: "M4 8h10M4 12h14M4 16h8" }],
    ["path", { d: "M16 7l4 5-4 5" }],
  ],
  path_fine: [
    ["path", { d: "M5 7h14M5 10h14M5 13h14M5 16h14" }],
  ],
};

const DOMAIN_ICON = {
  light: "bulb",
  switch: "plug",
  input_boolean: "power",
  fan: "fan",
  climate: "thermo",
  media_player: "tv",
  vacuum: "vacuum",
  cover: "blinds",
  scene: "sparkle",
  script: "refresh",
  button: "tap",
  input_button: "tap",
  select: "tune",
  input_select: "tune",
  number: "tune",
  input_number: "tune",
};

const VIEWS = [
  { id: "accueil", label: "Accueil", icon: "home" },
  { id: "carte", label: "Carte", icon: "map" },
  { id: "chauffage", label: "Chauffage", icon: "flame" },
  { id: "robot", label: "Ménage", icon: "vacuum" },
  { id: "lumiere", label: "Lumière", icon: "bulb" },
  { id: "cuisine", label: "Cuisine", icon: "oven" },
  { id: "pieces", label: "Pièces", icon: "rooms" },
];
const CATEGORY_VIEW = { menage: "robot", lumieres: "lumiere", cuisine: "cuisine", chauffage: "chauffage" };

const TOGGLES = new Set(["light", "switch", "input_boolean", "fan"]);
const CONFIRM_MS = 4000;
const CONFIRM_WAIT = 8000;

function h(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}
function s(tag, attrs = {}) {
  const node = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}
function icon(name) {
  const svg = s("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "1.7",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  });
  for (const [tag, attrs] of ICONS[name] || ICONS.tune) svg.appendChild(s(tag, attrs));
  return svg;
}
function button(cls, label, glyph) {
  const el = h("button", cls);
  el.type = "button";
  if (glyph) el.appendChild(icon(glyph));
  if (label) el.appendChild(h("span", "", label));
  return el;
}

const one = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const zero = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
const upTo2 = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 });
const num = (value) => (value == null || value === "" ? NaN : Number(value));
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function temp1(value) {
  const n = num(value);
  return Number.isFinite(n) ? one.format(n) : "—";
}
function temp0(value) {
  const n = num(value);
  if (!Number.isFinite(n)) return "—";
  return Math.abs(n - Math.round(n)) < 0.05 ? zero.format(n) : one.format(n);
}
function formatMinutes(value) {
  const n = num(value);
  if (!Number.isFinite(n)) return "—";
  const m = Math.max(0, Math.round(n));
  if (m < 60) return `${m} min`;
  const hours = Math.floor(m / 60);
  const rest = m % 60;
  return rest ? `${hours} h ${String(rest).padStart(2, "0")}` : `${hours} h`;
}
function formatTime(date, timeZone) {
  try {
    return new Intl.DateTimeFormat("fr-FR", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(date);
  } catch {
    return new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(date);
  }
}
function formatDay(date, timeZone, opts = { weekday: "long", day: "numeric", month: "long" }) {
  let text;
  try {
    text = new Intl.DateTimeFormat("fr-FR", { timeZone, ...opts }).format(date);
  } catch {
    text = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", ...opts }).format(date);
  }
  return text.charAt(0).toUpperCase() + text.slice(1);
}
function formatStamp(iso, timeZone) {
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) return "";
  try {
    const day = new Intl.DateTimeFormat("fr-FR", { timeZone, day: "numeric", month: "long", year: "numeric" }).format(date);
    return `${day}, ${formatTime(date, timeZone)}`;
  } catch {
    return "";
  }
}
function formatWhen(iso, timeZone) {
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) return "—";
  const sameDay = formatDay(date, timeZone, { day: "numeric", month: "numeric" }) === formatDay(new Date(), timeZone, { day: "numeric", month: "numeric" });
  return sameDay ? formatTime(date, timeZone) : `${formatDay(date, timeZone, { weekday: "short", day: "numeric" })}, ${formatTime(date, timeZone)}`;
}
function hourOf(date, timeZone) {
  return Number(formatTime(date, timeZone).slice(0, 2));
}

/* ---------- état ---------- */

let timeZone = "Europe/Paris";
let current = null;
let toastTimer = 0;
let viewId = "accueil";
let roomFilter = "all";
let mapRoom = null;
let mapMode = "iso";
let robotPick = null;
let dishFilter = "all";
const roomPicks = new Map();
let navSig = "";
let builtFor = "";
let parts = [];
let animate = false;
let controls = new Map();
let devices = new Map();
const busy = new Set();
const optimistic = new Map();
const failed = new Map();
const pendingValue = new Map();
const pendingTimers = new Map();
const armed = new Map();

function interactive() {
  return Boolean(current) && !current.readonly;
}

function effective(ctrl) {
  if (!ctrl) return null;
  let out = ctrl;
  const opt = optimistic.get(ctrl.entity_id);
  if (opt) out = { ...out, ...opt.patch };
  if (pendingValue.has(ctrl.entity_id)) {
    const v = pendingValue.get(ctrl.entity_id);
    out = { ...out, [ctrl.domain === "climate" ? "temperature" : "value"]: v };
  }
  return out;
}
const ctrlOf = (id) => effective(controls.get(id) || null);

function setText(node, text) {
  const next = text == null ? "" : String(text);
  if (node.textContent === next) return;
  node.textContent = next;
  if (!animate) return;
  node.classList.remove("bump");
  void node.offsetWidth;
  node.classList.add("bump");
}

function tick() {
  const now = new Date();
  $("clock").textContent = formatTime(now, timeZone);
  $("date").textContent = formatDay(now, timeZone);
  const hour = hourOf(now, timeZone);
  $("greeting").textContent = hour >= 5 && hour < 18 ? "Bonjour" : "Bonsoir";
}

/* ---------- commandes ---------- */

function toast(text, tone = "") {
  const el = $("toast");
  el.textContent = text;
  el.className = tone ? `toast show ${tone}` : "toast show";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), tone === "error" ? 5000 : 2600);
}

function matches(ctrl, patch) {
  for (const [key, want] of Object.entries(patch)) {
    if (key === "label" || key === "options") continue;
    const have = ctrl[key];
    if (typeof want === "number") {
      const tolerance = key === "brightness" || key === "volume" || key === "position" || key === "percentage" ? 2 : key === "kelvin" ? 60 : 0.01;
      if (!(typeof have === "number" && Math.abs(have - want) <= tolerance)) return false;
    } else if (Array.isArray(want)) {
      if (!Array.isArray(have) || Math.abs(have[0] - want[0]) > 3 || Math.abs(have[1] - want[1]) > 3) return false;
    } else if (have !== want) return false;
  }
  return true;
}

function reconcile() {
  const now = Date.now();
  for (const [id, opt] of optimistic) {
    const ctrl = controls.get(id);
    if (!ctrl) {
      optimistic.delete(id);
    } else if (matches(ctrl, opt.patch)) {
      optimistic.delete(id);
    } else if (now > opt.until && !busy.has(id)) {
      optimistic.delete(id);
      toast(`${ctrl.name} n'a pas confirmé. État réel affiché.`, "error");
      flagError(id);
    }
  }
}

function flagError(id) {
  failed.set(id, Date.now() + 1400);
  setTimeout(() => {
    if ((failed.get(id) || 0) <= Date.now()) failed.delete(id);
    refresh();
  }, 1500);
}

async function command(ctrl, service, data = {}, opts = {}) {
  if (!interactive() || !ctrl) return false;
  const id = ctrl.entity_id;
  if (busy.has(id)) return false;
  if (!ctrl.available) {
    toast(`${ctrl.name} est indisponible pour le moment.`, "error");
    flagError(id);
    return false;
  }
  if (opts.patch) optimistic.set(id, { patch: opts.patch, until: Date.now() + CONFIRM_WAIT });
  busy.add(id);
  refresh();
  let ok = false;
  try {
    const res = await fetch("api/command", {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ entity_id: id, service, data, confirm: opts.confirm === true }),
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(typeof payload.error === "string" ? payload.error : "Commande refusée.");
    ok = true;
    busy.delete(id);
    if (payload.view) onView(payload.view);
    if (opts.done) toast(payload.demo ? `Exemple : ${opts.done}` : opts.done);
  } catch (err) {
    optimistic.delete(id);
    toast(err instanceof Error && err.message ? `${ctrl.name} : ${err.message}` : "Commande refusée.", "error");
    flagError(id);
  } finally {
    busy.delete(id);
    refresh();
  }
  return ok;
}

function toggleLabel(ctrl, on, setting) {
  if (ctrl.domain === "light" || ctrl.domain === "media_player") return on ? "Allumée" : "Éteinte";
  if (ctrl.domain === "fan") return on ? "En marche" : "Arrêté";
  if (setting) return on ? "Activé" : "Désactivé";
  return on ? "Allumé" : "Éteint";
}

function toggle(ctrl, setting = false) {
  if (!ctrl) return;
  const on = !ctrl.on;
  const domain = ctrl.domain;
  const service = on ? "turn_on" : "turn_off";
  const state = domain === "media_player" ? (on ? "on" : "off") : on ? "on" : "off";
  command(ctrl, service, {}, { patch: { on, state, label: toggleLabel(ctrl, on, setting) } });
}

/** Actions irréversibles : premier appui pour armer, second dans les 4 s pour lancer. */
function armOrRun(ctrl, run) {
  const until = armed.get(ctrl.entity_id) || 0;
  if (Date.now() > until) {
    armed.set(ctrl.entity_id, Date.now() + CONFIRM_MS);
    setTimeout(() => {
      if ((armed.get(ctrl.entity_id) || 0) <= Date.now()) armed.delete(ctrl.entity_id);
      refresh();
    }, CONFIRM_MS + 50);
    refresh();
    return;
  }
  armed.delete(ctrl.entity_id);
  run();
}
const isArmed = (id) => (armed.get(id) || 0) > Date.now();

function runAction(ctrl) {
  if (!ctrl) return;
  const verb = ctrl.domain === "scene" ? "activée" : ctrl.domain === "script" ? "lancé" : "envoyé";
  const service = ctrl.domain === "scene" || ctrl.domain === "script" ? "turn_on" : "press";
  const go = () => command(ctrl, service, {}, { confirm: ctrl.confirm, done: `${ctrl.name} : ${verb}.` });
  if (ctrl.confirm) armOrRun(ctrl, go);
  else go();
}

function stepOf(ctrl) {
  return num(ctrl.step) > 0 ? num(ctrl.step) : 1;
}

function nudge(ctrl, direction) {
  if (!ctrl || !interactive()) return;
  const id = ctrl.entity_id;
  const climate = ctrl.domain === "climate";
  const step = stepOf(ctrl);
  const eff = effective(ctrl);
  const base = num(climate ? eff.temperature ?? current?.heating?.setpoint : eff.value);
  if (!Number.isFinite(base)) return;
  const lo = num(ctrl.min);
  const raw = base + direction * step;
  const next = Math.round((lo + Math.round((raw - lo) / step) * step) * 1e6) / 1e6;
  if (next < lo - 1e-6 || next > num(ctrl.max) + 1e-6) return;
  pendingValue.set(id, next);
  refresh();
  clearTimeout(pendingTimers.get(id));
  pendingTimers.set(
    id,
    setTimeout(async () => {
      const value = pendingValue.get(id);
      pendingValue.delete(id);
      const live = controls.get(id);
      if (climate) {
        await command(live, "set_temperature", { temperature: value }, { patch: { temperature: value }, done: `Consigne ${temp1(value)}° envoyée.` });
      } else {
        await command(live, "set_value", { value }, { patch: { value, label: `${upTo2.format(value)}${live?.unit ? ` ${live.unit}` : ""}` } });
      }
    }, 700),
  );
}

/* ---------- appui court / appui long ---------- */

function pressable(el, { onTap, onLong }) {
  let timer = 0;
  let fired = false;
  let x = 0;
  let y = 0;
  el.addEventListener("pointerdown", (event) => {
    if (event.button) return;
    fired = false;
    x = event.clientX;
    y = event.clientY;
    if (onLong) {
      timer = setTimeout(() => {
        fired = true;
        navigator.vibrate?.(12);
        onLong();
      }, 520);
    }
  });
  const cancel = () => clearTimeout(timer);
  el.addEventListener("pointermove", (event) => {
    if (Math.hypot(event.clientX - x, event.clientY - y) > 10) cancel();
  });
  el.addEventListener("pointerup", cancel);
  el.addEventListener("pointercancel", cancel);
  el.addEventListener("pointerleave", cancel);
  el.addEventListener("contextmenu", (event) => {
    if (onLong) event.preventDefault();
  });
  el.addEventListener("click", (event) => {
    if (fired) {
      fired = false;
      event.preventDefault();
      return;
    }
    onTap?.();
  });
}

/* ---------- tuiles ---------- */

function tileShell(glyph, name, opts = {}) {
  const el = h("article", "tile");
  const mark = h("span", "tile-icon");
  mark.appendChild(icon(glyph));
  const body = h("div", "tile-body");
  const label = h("p", "tile-name", name);
  const value = h("p", "tile-value", "—");
  const sub = h("p", "tile-sub", "");
  body.append(label, value, sub);
  el.append(mark, body);
  let press = null;
  if (opts.onTap || opts.onLong) {
    press = button("tile-press", null);
    press.setAttribute("aria-label", name);
    pressable(press, opts);
    el.prepend(press);
    el.classList.add("is-pressable");
  }
  let knob = null;
  if (opts.toggle) {
    knob = h("span", "switch");
    knob.appendChild(h("i"));
    el.appendChild(knob);
  }
  let more = null;
  if (opts.onMore) {
    more = button("tile-more", null, "dots");
    more.setAttribute("aria-label", `Réglages : ${name}`);
    more.addEventListener("click", opts.onMore);
    el.appendChild(more);
  }
  let fill = null;
  if (opts.bar) {
    const bar = h("span", "bar");
    fill = h("i");
    bar.appendChild(fill);
    el.appendChild(bar);
  }
  if (opts.wide) el.classList.add("wide");
  return {
    el,
    update(v) {
      setText(label, v.name ?? name);
      setText(value, v.value ?? "—");
      setText(sub, v.sub || "");
      sub.hidden = !v.sub;
      el.dataset.tone = v.tone || "";
      el.classList.toggle("is-on", Boolean(v.on));
      el.classList.toggle("is-busy", Boolean(v.busy));
      el.classList.toggle("is-error", Boolean(v.error));
      el.classList.toggle("is-armed", Boolean(v.armed));
      el.classList.toggle("is-off-line", v.available === false);
      if (press) {
        press.disabled = Boolean(v.disabled);
        if (opts.toggle) press.setAttribute("aria-pressed", v.on ? "true" : "false");
        if (v.aria) press.setAttribute("aria-label", v.aria);
      }
      if (fill) fill.style.width = `${clamp(num(v.bar) || 0, 0, 100)}%`;
    },
  };
}

/** Onglet dédié pour les réglages avancés ; null si tout reste dans la popup. */
function dedicatedViewFor(device) {
  if (!device) return null;
  if (device.kind === "oven") return "cuisine";
  const d = device.primary?.domain;
  if (d === "vacuum") return "robot";
  if (d === "light") return "lumiere";
  if (d === "climate") return "chauffage";
  return null;
}

function hasSheet(device) {
  if (!device) return false;
  const p = device.primary;
  const tab = dedicatedViewFor(device);
  // Avec onglet dédié : popup seulement s'il reste des actions rapides utiles.
  if (tab) {
    if (device.kind === "oven") return true;
    if (!p || p.readOnly) return false;
    if (p.domain === "vacuum") return true;
    if (p.domain === "light") return true;
    if (p.domain === "climate") return true;
    return false;
  }
  if (device.settings.length || device.infos.length) return true;
  if (!p) return false;
  if (p.domain === "light") return p.dimmable || p.colorTemp || p.color;
  return ["media_player", "vacuum", "cover", "fan", "climate", "select", "input_select", "number", "input_number"].includes(p.domain);
}

function tapOf(ctrl, openSheet, setting = false) {
  if (!ctrl) return openSheet;
  if (TOGGLES.has(ctrl.domain)) return () => toggle(ctrlOf(ctrl.entity_id), setting);
  // TV : pas d’allumage sur la tuile — uniquement via la popup (⋯).
  if (["scene", "script", "button", "input_button"].includes(ctrl.domain)) return () => runAction(ctrlOf(ctrl.entity_id));
  return openSheet;
}

function hint(ctrl, setting = false) {
  if (!interactive() || !ctrl) return "";
  if (!ctrl.available) return "Indisponible";
  if (isArmed(ctrl.entity_id)) return "Toucher encore pour confirmer";
  if (setting && TOGGLES.has(ctrl.domain)) return ctrl.on ? "Toucher pour désactiver" : "Toucher pour activer";
  if (TOGGLES.has(ctrl.domain)) return ctrl.on ? "Toucher pour éteindre" : "Toucher pour allumer";
  if (ctrl.domain === "media_player") return "Toucher pour régler";
  if (["scene", "script", "button", "input_button"].includes(ctrl.domain)) return "Toucher pour lancer";
  if (ctrl.domain === "select" || ctrl.domain === "input_select") return "Toucher pour choisir";
  return "Toucher pour régler";
}

function describe(device, ctrl, view, setting = false) {
  const base = {
    busy: ctrl && busy.has(ctrl.entity_id),
    error: ctrl && failed.has(ctrl.entity_id),
    armed: ctrl && isArmed(ctrl.entity_id),
    available: ctrl ? ctrl.available : true,
  };
  if (device?.kind === "oven") {
    const o = view.oven || {};
    const target = num(o.target);
    const temperature = num(o.temperature);
    return {
      ...base,
      value: o.on ? `${temp0(temperature)}°` : o.presence === "unavailable" ? "Indisponible" : "Éteint",
      sub: o.on ? [o.programLabel, o.remainingMin != null ? `encore ${formatMinutes(o.remainingMin)}` : ""].filter(Boolean).join(" · ") : interactive() ? "Toucher pour les détails" : "",
      tone: o.on ? "hot" : "off",
      on: o.on,
      bar: o.on && target > 0 ? (temperature / target) * 100 : 0,
    };
  }
  if (!ctrl) {
    const [a, b] = device?.infos || [];
    return { ...base, value: a ? a.value ?? formatWhen(a.time, timeZone) : "—", sub: b ? `${b.name} : ${b.value ?? formatWhen(b.time, timeZone)}` : "", tone: "blue" };
  }
  const d = ctrl.domain;
  const sub = hint(ctrl, setting);
  if (d === "light") {
    const bits = [ctrl.on && ctrl.brightness ? `${ctrl.brightness} %` : "", sub].filter(Boolean);
    return { ...base, value: ctrl.label, sub: bits.join(" · "), tone: ctrl.on ? "sun" : "off", on: ctrl.on };
  }
  if (TOGGLES.has(d)) {
    const extra = d === "fan" && ctrl.on && ctrl.percentage != null ? `${ctrl.percentage} %` : "";
    return { ...base, value: ctrl.label, sub: [extra, sub].filter(Boolean).join(" · "), tone: ctrl.on ? "green" : "off", on: ctrl.on };
  }
  if (d === "media_player") {
    const line = ctrl.title && ctrl.artist ? `${ctrl.title} · ${ctrl.artist}` : ctrl.title || ctrl.source || "";
    return { ...base, value: ctrl.label, sub: line || sub, tone: ctrl.on ? "blue" : "off", on: ctrl.on };
  }
  if (d === "vacuum") {
    const battery = ctrl.battery ?? device?.battery;
    return {
      ...base,
      value: ctrl.label,
      sub: [Number.isFinite(num(battery)) ? `Batterie ${zero.format(battery)} %` : "", interactive() && ctrl.available ? "Toucher pour piloter" : ""].filter(Boolean).join(" · "),
      tone: ctrl.state === "cleaning" ? "green" : ctrl.state === "error" ? "red" : "blue",
      on: ctrl.state === "cleaning",
      bar: battery,
    };
  }
  if (d === "climate") {
    const heating = ctrl.action === "En chauffe";
    const setpoint = ctrl.temperature ?? view.heating?.setpoint;
    return { ...base, value: `${temp1(ctrl.current ?? view.heating?.ambient)}°`, sub: `Consigne ${temp1(setpoint)}°${ctrl.action ? ` · ${ctrl.action}` : ""}`, tone: heating ? "hot" : "moon", on: heating };
  }
  if (d === "cover") {
    return { ...base, value: ctrl.label, sub: [ctrl.position != null ? `${ctrl.position} %` : "", sub].filter(Boolean).join(" · "), tone: ctrl.on ? "blue" : "off", on: ctrl.on };
  }
  if (d === "scene" || d === "button" || d === "input_button") {
    return { ...base, value: base.armed ? "Confirmer ?" : d === "scene" ? "Activer" : "Lancer", sub, tone: base.armed ? "sun" : "moon", on: base.armed };
  }
  if (d === "script") {
    return { ...base, value: base.armed ? "Confirmer ?" : ctrl.label, sub, tone: base.armed || ctrl.on ? "sun" : "moon", on: base.armed || ctrl.on };
  }
  if (d === "select" || d === "input_select") {
    const label = (ctrl.options || []).find((o) => o.value === ctrl.state)?.label || ctrl.label;
    return { ...base, value: label, sub: ctrl.readOnly ? "" : sub, tone: "blue" };
  }
  return { ...base, value: ctrl.label, sub: ctrl.readOnly ? "" : sub, tone: "blue" };
}

function deviceTile(device) {
  const id = device.id;
  const ctrl = device.primary;
  const live = interactive();
  const sheetable = live && hasSheet(device);
  const open = sheetable ? () => openSheet({ deviceId: id }) : null;
  const tap = live ? (ctrl ? tapOf(ctrl, open) : open) : null;
  const glyph = device.kind === "oven" ? "oven" : DOMAIN_ICON[ctrl?.domain] || "gauge";
  const t = tileShell(glyph, device.name, {
    onTap: tap,
    onLong: sheetable ? open : null,
    onMore: sheetable && tap !== open ? open : null,
    toggle: live && ctrl && TOGGLES.has(ctrl.domain),
    bar: device.kind === "oven" || ctrl?.domain === "vacuum",
  });
  t.el.dataset.kind = device.kind;
  parts.push({
    update(view) {
      const dev = devices.get(id);
      if (!dev) return;
      const c = ctrlOf(dev.primary?.entity_id);
      t.update({ ...describe(dev, c, view), name: dev.name, aria: `${dev.name} : ${describe(dev, c, view).value}` });
    },
  });
  return t;
}

function controlTile(entityId, opts = {}) {
  const ctrl = controls.get(entityId);
  if (!ctrl) return null;
  const live = interactive() && !ctrl.readOnly;
  const open = () => openSheet({ entityId });
  const tap = live ? tapOf(ctrl, open, true) : null;
  const t = tileShell(opts.icon || DOMAIN_ICON[ctrl.domain] || "tune", opts.name || ctrl.name, {
    onTap: tap,
    toggle: live && TOGGLES.has(ctrl.domain),
    wide: opts.wide,
  });
  parts.push({
    update(view) {
      const c = ctrlOf(entityId);
      if (c) t.update({ ...describe(null, c, view, true), name: opts.name || c.name });
    },
  });
  return t;
}

function infoTile(glyph, name, read) {
  const t = tileShell(glyph, name);
  parts.push({ update: (view) => t.update(read(view)) });
  return t;
}

/** Libellés d’affichage des plages HA « Soleil » / « Lune ». */
const PHASE_UI = {
  Soleil: { tile: "Présent", plage: "Présent · chauffage max", summary: "Présent à la maison" },
  Lune: { tile: "Absent", plage: "Absent · chauffage min", summary: "Absent de la maison" },
};

function phaseUi(phase) {
  return PHASE_UI[phase] || null;
}

/** Tuile à deux boutons − / + pour un réglage numérique (températures Présent et Absent). */
function numberTile(entityId, glyph, name, tone, isNow) {
  const ctrl = controls.get(entityId);
  const live = interactive() && ctrl && !ctrl.readOnly;
  const t = tileShell(glyph, name);
  t.el.classList.add("has-steps");
  let minus = null;
  let plus = null;
  if (live) {
    const row = h("div", "mini-steps");
    minus = button("mini-step", null, "minus");
    minus.setAttribute("aria-label", `Baisser ${name}`);
    plus = button("mini-step", null, "plus");
    plus.setAttribute("aria-label", `Monter ${name}`);
    minus.addEventListener("click", () => nudge(controls.get(entityId), -1));
    plus.addEventListener("click", () => nudge(controls.get(entityId), 1));
    row.append(minus, plus);
    t.el.appendChild(row);
  }
  parts.push({
    update(view) {
      const c = ctrlOf(entityId);
      const now = isNow(view);
      const value = c ? c.value : null;
      t.update({
        value: `${temp1(value)}°`,
        sub: pendingValue.has(entityId) ? "envoi…" : now ? "En cours" : "",
        tone,
        on: now,
        busy: busy.has(entityId),
        error: failed.has(entityId),
      });
      if (live && c) {
        minus.disabled = !Number.isFinite(num(value)) || num(value) - stepOf(c) < num(c.min) - 1e-6;
        plus.disabled = !Number.isFinite(num(value)) || num(value) + stepOf(c) > num(c.max) + 1e-6;
      }
    },
  });
  return t;
}

/* ---------- cadran, courbe, jauge ---------- */

function polar(r, deg, cx = 100, cy = 100) {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}
function arc(r, a0, a1, cx = 100, cy = 100) {
  const end = Math.max(a1, a0 + 0.01);
  const [x0, y0] = polar(r, a0, cx, cy);
  const [x1, y1] = polar(r, end, cx, cy);
  const large = end - a0 > 180 ? 1 : 0;
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

const DIAL_START = 135;
const DIAL_SWEEP = 270;
const DIAL_LO = 10;
const DIAL_HI = 28;

function shownSetpoint(view) {
  const id = view.heating?.ids?.climate;
  const c = id ? ctrlOf(id) : null;
  return num(c?.temperature ?? view.heating?.setpoint);
}

function stepper(label, onMinus, onPlus) {
  const row = h("div", "stepper");
  const minus = button("step", null, "minus");
  minus.setAttribute("aria-label", "Baisser");
  const plus = button("step", null, "plus");
  plus.setAttribute("aria-label", "Monter");
  const read = h("div", "step-read");
  const value = h("span", "", "—");
  read.append(value, h("small", "", label));
  minus.addEventListener("click", onMinus);
  plus.addEventListener("click", onPlus);
  row.append(minus, read, plus);
  return { row, minus, plus, read, value };
}

function dial() {
  const el = h("div", "dial-wrap");
  const box = h("div", "dial");
  const svg = s("svg", { viewBox: "0 0 200 200", "aria-hidden": "true" });
  const ticks = s("g", { class: "dial-ticks" });
  for (let i = 0; i <= 18; i += 1) {
    const a = DIAL_START + (DIAL_SWEEP * i) / 18;
    const [x0, y0] = polar(94, a);
    const [x1, y1] = polar(i % 3 === 0 ? 86 : 89, a);
    ticks.appendChild(s("line", { x1: x0.toFixed(2), y1: y0.toFixed(2), x2: x1.toFixed(2), y2: y1.toFixed(2) }));
  }
  const track = s("path", { class: "dial-track", d: arc(76, DIAL_START, DIAL_START + DIAL_SWEEP) });
  const fill = s("path", { class: "dial-fill" });
  const knob = s("circle", { class: "dial-knob", r: "8" });
  const dot = s("circle", { class: "dial-dot", r: "4.5" });
  svg.append(ticks, track, fill, knob, dot);
  const center = h("div", "dial-center");
  const cap = h("p", "dial-cap", "Ambiante");
  const big = h("p", "dial-big", "—");
  const chip = h("p", "chip", "");
  center.append(cap, big, chip);
  box.append(svg, center);
  el.appendChild(box);

  const climateId = current?.heating?.ids?.climate;
  const withControls = interactive() && Boolean(climateId);
  let st = null;
  if (withControls) {
    st = stepper("consigne", () => nudge(controls.get(climateId), -1), () => nudge(controls.get(climateId), 1));
    el.appendChild(st.row);
  }

  return {
    el,
    update(data) {
      const heat = data.heating;
      const shown = shownSetpoint(data);
      const ratio = (v) => clamp((v - DIAL_LO) / (DIAL_HI - DIAL_LO), 0, 1);
      const ambient = num(heat.ambient);
      const setAngle = DIAL_START + DIAL_SWEEP * (Number.isFinite(shown) ? ratio(shown) : 0);
      fill.setAttribute("d", arc(76, DIAL_START, setAngle));
      const [kx, ky] = polar(76, setAngle);
      knob.setAttribute("cx", kx.toFixed(2));
      knob.setAttribute("cy", ky.toFixed(2));
      knob.style.display = Number.isFinite(shown) ? "" : "none";
      if (Number.isFinite(ambient)) {
        const [dx, dy] = polar(76, DIAL_START + DIAL_SWEEP * ratio(ambient));
        dot.setAttribute("cx", dx.toFixed(2));
        dot.setAttribute("cy", dy.toFixed(2));
        dot.style.display = "";
      } else {
        dot.style.display = "none";
      }
      const heating = heat.action === "heating" || heat.action === "preheating";
      box.dataset.tone = heat.mode === "off" ? "off" : heating ? "hot" : heat.phase === "Soleil" ? "sun" : "moon";
      setText(cap, heat.ambientIllustrative ? "Ambiante illustrée" : "Ambiante · Salon");
      setText(big, `${temp1(ambient)}°`);
      setText(chip, heat.mode === "off" ? "Arrêt" : heat.actionLabel || "—");
      chip.dataset.tone = heating ? "hot" : "";
      if (st) {
        const c = ctrlOf(climateId);
        const step = stepOf(c || { step: heat.step });
        setText(st.value, temp1(shown));
        st.read.classList.toggle("is-pending", pendingValue.has(climateId) || busy.has(climateId));
        st.minus.disabled = !c?.available || !Number.isFinite(shown) || shown - step < num(c?.min ?? heat.min) - 0.001;
        st.plus.disabled = !c?.available || !Number.isFinite(shown) || shown + step > num(c?.max ?? heat.max) + 0.001;
      }
    },
  };
}

function chart(tall) {
  const el = h("figure", tall ? "chart tall" : "chart");
  const head = h("figcaption", "chart-head");
  const title = h("span", "", "Dernières 24 h");
  const range = h("span", "chart-range", "");
  head.append(title, range);
  const svg = s("svg", { viewBox: "0 0 320 120", preserveAspectRatio: "none", "aria-hidden": "true" });
  const defs = s("defs");
  const grad = s("linearGradient", { id: `area-${Math.random().toString(36).slice(2, 8)}`, x1: "0", y1: "0", x2: "0", y2: "1" });
  grad.append(s("stop", { offset: "0", "stop-color": "currentColor", "stop-opacity": "0.35" }), s("stop", { offset: "1", "stop-color": "currentColor", "stop-opacity": "0" }));
  defs.appendChild(grad);
  const area = s("path", { class: "chart-area", fill: `url(#${grad.id})` });
  const line = s("path", { class: "chart-line" });
  const target = s("line", { class: "chart-target", x1: "0", x2: "320" });
  svg.append(defs, area, target, line);
  const foot = h("div", "chart-foot");
  const from = h("span", "", "");
  const note = h("span", "chart-note", "");
  const to = h("span", "", "");
  foot.append(from, note, to);
  const empty = h("p", "chart-empty", "Historique en cours de lecture…");
  el.append(head, svg, foot, empty);
  return {
    el,
    update(data) {
      const points = (data.series || []).filter((p) => Number.isFinite(num(p.v)));
      const has = points.length > 1;
      svg.style.display = has ? "" : "none";
      foot.style.display = has ? "" : "none";
      empty.hidden = has;
      if (!has) return;
      const values = points.map((p) => num(p.v));
      const setpoint = shownSetpoint(data);
      const all = Number.isFinite(setpoint) ? [...values, setpoint] : values;
      const lo = Math.min(...all) - 0.4;
      const hi = Math.max(...all) + 0.4;
      const x = (i) => (i / (points.length - 1)) * 320;
      const y = (v) => 112 - ((v - lo) / (hi - lo)) * 100;
      const d = points.map((p, i) => `${i ? "L" : "M"} ${x(i).toFixed(1)} ${y(num(p.v)).toFixed(1)}`).join(" ");
      line.setAttribute("d", d);
      area.setAttribute("d", `${d} L 320 120 L 0 120 Z`);
      if (Number.isFinite(setpoint)) {
        target.setAttribute("y1", y(setpoint).toFixed(1));
        target.setAttribute("y2", y(setpoint).toFixed(1));
        target.style.display = "";
      } else {
        target.style.display = "none";
      }
      setText(range, `${temp1(Math.min(...values))}° – ${temp1(Math.max(...values))}°`);
      setText(from, formatTime(new Date(points[0].t), timeZone));
      setText(to, formatTime(new Date(points.at(-1).t), timeZone));
      setText(note, data.seriesIllustrative ? "courbe illustrée · pointillés : consigne" : "pointillés : consigne");
    },
  };
}

function gauge(name, unit, lo, hi, toneOf) {
  const el = h("div", "gauge");
  const svg = s("svg", { viewBox: "0 0 200 116", "aria-hidden": "true" });
  const track = s("path", { class: "gauge-track", d: arc(80, 180, 360, 100, 104) });
  const fill = s("path", { class: "gauge-fill" });
  svg.append(track, fill);
  const center = h("div", "gauge-center");
  const big = h("p", "gauge-big", "—");
  const cap = h("p", "gauge-cap", name);
  center.append(big, cap);
  el.append(svg, center);
  return {
    el,
    update(value, caption) {
      const v = num(value);
      const ratio = Number.isFinite(v) ? clamp((v - lo) / (hi - lo), 0, 1) : 0;
      fill.setAttribute("d", arc(80, 180, 180 + 180 * ratio, 100, 104));
      fill.style.display = ratio > 0 ? "" : "none";
      el.dataset.tone = Number.isFinite(v) ? toneOf(v) : "off";
      setText(big, Number.isFinite(v) ? `${temp0(v)}${unit}` : "—");
      setText(cap, caption || name);
    },
  };
}

function planButton(entityId) {
  const el = button("action wide", null);
  const glyph = h("span", "action-icon");
  glyph.appendChild(icon("refresh"));
  const label = h("span", "", "Revenir au planning");
  el.append(glyph, label);
  el.addEventListener("click", () => {
    const c = ctrlOf(entityId);
    if (c) armOrRun(c, () => command(c, "turn_on", {}, { confirm: true, done: "Retour au planning lancé." }));
  });
  return {
    el,
    update() {
      const c = ctrlOf(entityId);
      const on = isArmed(entityId);
      el.classList.toggle("is-armed", on);
      el.classList.toggle("is-busy", busy.has(entityId));
      el.classList.toggle("is-error", failed.has(entityId));
      el.disabled = !c?.available || busy.has(entityId);
      label.textContent = busy.has(entityId) ? "Envoi…" : on ? "Toucher encore pour confirmer" : "Revenir au planning";
    },
  };
}

/* ---------- feuille de réglages ---------- */

const sheet = { open: false, key: null, sig: "", parts: [], openedAt: 0 };

function rangeControl(label, opts) {
  const wrap = h("div", "field");
  const head = h("div", "field-head");
  const name = h("span", "", label);
  const value = h("span", "field-value", "—");
  head.append(name, value);
  const input = h("input", "range");
  input.type = "range";
  input.min = String(opts.min);
  input.max = String(opts.max);
  input.step = String(opts.step || 1);
  input.setAttribute("aria-label", label);
  if (opts.gradient) input.style.setProperty("--track", opts.gradient);
  let dragging = false;
  const paintFill = () => {
    const ratio = (Number(input.value) - opts.min) / (opts.max - opts.min || 1);
    input.style.setProperty("--p", `${clamp(ratio, 0, 1) * 100}%`);
  };
  input.addEventListener("input", () => {
    dragging = true;
    value.textContent = opts.format(Number(input.value));
    paintFill();
  });
  input.addEventListener("change", () => {
    dragging = false;
    opts.send(Number(input.value));
  });
  wrap.append(head, input);
  return {
    el: wrap,
    update(ctrl) {
      const v = opts.get(ctrl);
      input.disabled = !ctrl.available || busy.has(ctrl.entity_id);
      wrap.classList.toggle("is-busy", busy.has(ctrl.entity_id));
      if (dragging) return;
      if (Number.isFinite(num(v))) input.value = String(v);
      setText(value, Number.isFinite(num(v)) ? opts.format(num(v)) : "—");
      paintFill();
    },
  };
}

function chipsControl(label, opts) {
  const wrap = h("div", "field");
  const head = h("div", "field-head");
  const name = h("span", "", label);
  const current = h("span", "field-value field-current", "");
  head.append(name, current);
  wrap.appendChild(head);
  const row = h("div", "chips");
  wrap.appendChild(row);
  let built = "";
  const buttons = new Map();
  return {
    el: wrap,
    update(ctrl) {
      const list = opts.options(ctrl);
      const sig = list.map((o) => `${o.value}:${o.label}`).join("|");
      if (sig !== built) {
        built = sig;
        row.replaceChildren();
        buttons.clear();
        for (const o of list) {
          const b = button("chip-btn", o.label);
          b.addEventListener("click", () => opts.send(o.value));
          buttons.set(o.value, b);
          row.appendChild(b);
        }
      }
      const now = opts.current(ctrl);
      const selected = list.find((o) => o.value === now);
      setText(current, selected?.label || "");
      current.hidden = !selected?.label;
      for (const [v, b] of buttons) {
        b.setAttribute("aria-pressed", v === now ? "true" : "false");
        b.disabled = !ctrl.available || busy.has(ctrl.entity_id);
      }
    },
  };
}

function actionsControl(items) {
  const row = h("div", "actions");
  const built = items.map((item) => {
    const b = button("big-btn", item.label, item.icon);
    b.addEventListener("click", () => item.run(ctrlOf(item.id)));
    row.appendChild(b);
    return { b, item };
  });
  return {
    el: row,
    update(ctrl) {
      for (const { b, item } of built) {
        b.hidden = item.visible ? !item.visible(ctrl) : false;
        b.disabled = !ctrl.available || busy.has(ctrl.entity_id);
        b.classList.toggle("is-on", Boolean(item.active?.(ctrl)));
        b.classList.toggle("is-armed", Boolean(item.armed?.(ctrl)));
        if (item.text) b.querySelector("span").textContent = item.text(ctrl);
      }
    },
  };
}

function powerControl(id) {
  const b = button("power-btn", "—", "power");
  b.addEventListener("click", () => toggle(ctrlOf(id)));
  return {
    el: b,
    update(ctrl) {
      b.classList.toggle("is-on", ctrl.on);
      b.classList.toggle("is-busy", busy.has(id));
      b.disabled = !ctrl.available || busy.has(id);
      b.setAttribute("aria-pressed", ctrl.on ? "true" : "false");
      b.querySelector("span").textContent = !ctrl.available ? "Indisponible" : ctrl.on ? "Éteindre" : "Allumer";
    },
  };
}

function stepperControl(id, label) {
  const ctrl = controls.get(id);
  const st = stepper(ctrl?.domain === "climate" ? "°C" : ctrl?.unit || "", () => nudge(controls.get(id), -1), () => nudge(controls.get(id), 1));
  const wrap = h("div", "field center");
  wrap.append(h("div", "field-head", label), st.row);
  return {
    el: wrap,
    update(c) {
      const climate = c.domain === "climate";
      const v = num(climate ? c.temperature ?? current?.heating?.setpoint : c.value);
      setText(st.value, Number.isFinite(v) ? (climate ? temp1(v) : upTo2.format(v)) : "—");
      st.read.classList.toggle("is-pending", pendingValue.has(id) || busy.has(id));
      st.minus.disabled = !c.available || !Number.isFinite(v) || v - stepOf(c) < num(c.min) - 1e-6;
      st.plus.disabled = !c.available || !Number.isFinite(v) || v + stepOf(c) > num(c.max) + 1e-6;
    },
  };
}

const SWATCHES = [
  ["Rouge", 0],
  ["Orange", 28],
  ["Jaune", 50],
  ["Vert", 120],
  ["Turquoise", 175],
  ["Bleu", 220],
  ["Violet", 275],
  ["Rose", 320],
];

function colorControl(id) {
  const wrap = h("div", "field");
  wrap.appendChild(h("div", "field-head", "Couleur"));
  const row = h("div", "swatches");
  const items = SWATCHES.map(([name, hue]) => {
    const b = button("swatch", null);
    b.style.setProperty("--c", `hsl(${hue} 90% 55%)`);
    b.setAttribute("aria-label", name);
    b.addEventListener("click", () => command(ctrlOf(id), "turn_on", { hs_color: [hue, 85] }, { patch: { on: true, state: "on", hs: [hue, 85], label: "Allumée" } }));
    row.appendChild(b);
    return { b, hue };
  });
  wrap.appendChild(row);
  return {
    el: wrap,
    update(ctrl) {
      for (const { b, hue } of items) {
        b.disabled = !ctrl.available || busy.has(id);
        const on = Array.isArray(ctrl.hs) && ctrl.hs[1] > 20 && Math.abs(((ctrl.hs[0] - hue + 540) % 360) - 180) < 15;
        b.setAttribute("aria-pressed", on ? "true" : "false");
      }
    },
  };
}

function settingRow(setting) {
  const id = setting.entity_id;
  const d = setting.domain;
  if (TOGGLES.has(d)) {
    const row = button("row", null);
    const name = h("span", "row-name", setting.name);
    const value = h("span", "row-value", "");
    const knob = h("span", "switch");
    knob.appendChild(h("i"));
    row.append(name, value, knob);
    row.addEventListener("click", () => toggle(ctrlOf(id), true));
    return {
      el: row,
      id,
      update(c) {
        row.classList.toggle("is-on", c.on);
        row.classList.toggle("is-busy", busy.has(id));
        row.classList.toggle("is-error", failed.has(id));
        row.disabled = !c.available || busy.has(id);
        row.setAttribute("aria-pressed", c.on ? "true" : "false");
        setText(value, c.label);
      },
    };
  }
  if ((d === "select" || d === "input_select") && !setting.readOnly) {
    const ch = chipsControl(setting.name, { options: (c) => c.options || [], current: (c) => c.state, send: (option) => command(ctrlOf(id), "select_option", { option }, { patch: { state: option } }) });
    return { el: ch.el, id, update: ch.update };
  }
  if ((d === "number" || d === "input_number") && !setting.readOnly) {
    const st = stepperControl(id, setting.name);
    return { el: st.el, id, update: st.update };
  }
  if (["script", "button", "input_button", "scene"].includes(d)) {
    const row = button("row action-row", null);
    const name = h("span", "row-name", setting.name);
    const value = h("span", "row-value", "");
    const glyph = h("span", "row-icon");
    glyph.appendChild(icon(DOMAIN_ICON[d]));
    row.append(glyph, name, value);
    row.addEventListener("click", () => runAction(ctrlOf(id)));
    return {
      el: row,
      id,
      update(c) {
        row.classList.toggle("is-armed", isArmed(id));
        row.classList.toggle("is-busy", busy.has(id));
        row.disabled = !c.available || busy.has(id);
        setText(value, busy.has(id) ? "Envoi…" : isArmed(id) ? "Toucher encore pour confirmer" : d === "scene" ? "Activer" : "Lancer");
      },
    };
  }
  const row = h("div", "row is-static");
  const name = h("span", "row-name", setting.name);
  const value = h("span", "row-value", "");
  row.append(name, value);
  return {
    el: row,
    id,
    update(c) {
      const label = (c.options || []).find((o) => o.value === c.state)?.label || c.label;
      setText(value, label);
    },
  };
}

/**
 * Contrôles du primaire.
 * `quick: true` = actions classiques seulement (popup) ; le reste vit dans l'onglet dédié.
 */
function primaryControls(ctrl, { quick = false } = {}) {
  const id = ctrl.entity_id;
  const out = [];
  const d = ctrl.domain;
  const send = (service, data, opts) => command(ctrlOf(id), service, data, opts);
  if (TOGGLES.has(d) || d === "media_player") out.push(powerControl(id));
  if (d === "light") {
    // Personnalisation (popup + onglet) : luminosité, blanc, couleur.
    if (ctrl.dimmable) {
      out.push(rangeControl("Luminosité", { min: 1, max: 100, step: 1, get: (c) => (c.on ? c.brightness ?? 100 : 0), format: (v) => `${v} %`, send: (v) => send("turn_on", { brightness_pct: v }, { patch: { on: true, state: "on", brightness: v, label: "Allumée" } }) }));
    }
    if (ctrl.colorTemp) {
      out.push(
        rangeControl("Blanc chaud ↔ froid", {
          min: ctrl.minKelvin,
          max: ctrl.maxKelvin,
          step: 50,
          gradient: "linear-gradient(90deg, #ffb35c, #fff4e5, #cfe3ff)",
          get: (c) => c.kelvin ?? Math.round((c.minKelvin + c.maxKelvin) / 2),
          format: (v) => (v < 3300 ? "Chaud" : v < 5000 ? "Neutre" : "Froid"),
          send: (v) => send("turn_on", { color_temp_kelvin: v }, { patch: { on: true, state: "on", kelvin: v, label: "Allumée" } }),
        }),
      );
    }
    if (ctrl.color) out.push(colorControl(id));
  }
  if (d === "fan") {
    if (ctrl.can?.speed) out.push(rangeControl("Vitesse", { min: 0, max: 100, step: 1, get: (c) => c.percentage ?? 0, format: (v) => `${v} %`, send: (v) => send("set_percentage", { percentage: v }, { patch: { percentage: v } }) }));
    if (ctrl.can?.preset) out.push(chipsControl("Mode", { options: (c) => c.presets, current: (c) => c.preset, send: (v) => send("set_preset_mode", { preset_mode: v }, { patch: { preset: v } }) }));
    if (ctrl.can?.oscillate) {
      out.push(actionsControl([{ id, label: "Oscillation", icon: "refresh", active: (c) => c.oscillating, run: (c) => send("oscillate", { oscillating: !c.oscillating }, { patch: { oscillating: !c.oscillating } }) }]));
    }
  }
  if (d === "media_player") {
    // Pas d'onglet TV dédié : volume / source restent dans la popup.
    if (ctrl.can?.volume) {
      out.push(rangeControl("Volume", { min: 0, max: 100, step: 1, get: (c) => c.volume ?? 0, format: (v) => `${v} %`, send: (v) => send("volume_set", { volume_level: v / 100 }, { patch: { volume: v } }) }));
    }
    const items = [];
    if (ctrl.can?.step) {
      items.push({ id, label: "Moins fort", icon: "minus", run: () => send("volume_down", {}, {}) });
      items.push({ id, label: "Plus fort", icon: "plus", run: () => send("volume_up", {}, {}) });
    }
    if (ctrl.can?.mute) items.push({ id, label: "Muet", icon: "mute", active: (c) => c.muted, text: (c) => (c.muted ? "Son coupé" : "Muet"), run: (c) => send("volume_mute", { is_volume_muted: !c.muted }, { patch: { muted: !c.muted } }) });
    if (items.length) out.push(actionsControl(items));
    const transport = [];
    if (ctrl.can?.previous) transport.push({ id, label: "Précédent", icon: "prev", run: () => send("media_previous_track", {}, {}) });
    if (ctrl.can?.play) transport.push({ id, label: "Lecture / pause", icon: "playpause", run: () => send("media_play_pause", {}, {}) });
    if (ctrl.can?.next) transport.push({ id, label: "Suivant", icon: "next", run: () => send("media_next_track", {}, {}) });
    if (transport.length) out.push(actionsControl(transport));
    if (ctrl.can?.source) out.push(chipsControl("Source", { options: (c) => c.sources.map((v) => ({ value: v, label: v })), current: (c) => c.source, send: (v) => send("select_source", { source: v }, { patch: { source: v } }) }));
  }
  if (d === "vacuum") {
    const quickActions = [
      { id, label: "Démarrer", icon: "play", visible: (c) => c.can.start, active: (c) => c.state === "cleaning", run: () => send("start", {}, { patch: { state: "cleaning", label: "En nettoyage" } }) },
      { id, label: "Pause", icon: "pause", visible: (c) => c.can.pause, active: (c) => c.state === "paused", run: () => send("pause", {}, { patch: { state: "paused", label: "En pause" } }) },
      { id, label: "Retour à la base", icon: "dock", visible: (c) => c.can.home, active: (c) => c.state === "returning", run: () => send("return_to_base", {}, { patch: { state: "returning", label: "Retour à la base" } }) },
    ];
    // « Où es-tu ? » = avancé → onglet dédié seulement.
    if (!quick) {
      quickActions.push({ id, label: "Où es-tu ?", icon: "locate", visible: (c) => c.can.locate, run: () => send("locate", {}, { done: "Le robot sonne." }) });
    }
    out.push(actionsControl(quickActions));
    // Puissance d'aspiration = personnalisation (reste dans la popup).
    if (ctrl.can?.fan) out.push(fanChoiceControl(id));
  }
  if (d === "cover") {
    out.push(
      actionsControl([
        { id, label: "Ouvrir", icon: "up", visible: (c) => c.can.open, run: () => send("open_cover", {}, { patch: { state: "opening" } }) },
        { id, label: "Stop", icon: "stop", visible: (c) => c.can.stop, run: () => send("stop_cover", {}, {}) },
        { id, label: "Fermer", icon: "down", visible: (c) => c.can.close, run: () => send("close_cover", {}, { patch: { state: "closing" } }) },
      ]),
    );
    if (ctrl.can?.position) out.push(rangeControl("Position", { min: 0, max: 100, step: 1, get: (c) => c.position ?? 0, format: (v) => (v === 0 ? "Fermé" : v === 100 ? "Ouvert" : `${v} %`), send: (v) => send("set_cover_position", { position: v }, { patch: { position: v } }) }));
  }
  if (d === "climate") {
    out.push(stepperControl(id, "Consigne"));
    if (!quick) {
      if (ctrl.hvacModes?.length > 1) out.push(chipsControl("Mode", { options: (c) => c.hvacModes, current: (c) => c.state, send: (v) => send("set_hvac_mode", { hvac_mode: v }, { patch: { state: v } }) }));
      if (ctrl.presets?.length) out.push(chipsControl("Préréglage", { options: (c) => c.presets, current: (c) => c.preset, send: (v) => send("set_preset_mode", { preset_mode: v }, { patch: { preset: v } }) }));
    }
  }
  if ((d === "select" || d === "input_select") && !ctrl.readOnly) {
    out.push(chipsControl("Choix", { options: (c) => c.options, current: (c) => c.state, send: (v) => send("select_option", { option: v }, { patch: { state: v } }) }));
  }
  if ((d === "number" || d === "input_number") && !ctrl.readOnly) out.push(stepperControl(id, ctrl.name));
  if (["scene", "script", "button", "input_button"].includes(d)) {
    out.push(
      actionsControl([
        {
          id,
          label: "Lancer",
          icon: DOMAIN_ICON[d],
          armed: (c) => isArmed(c.entity_id),
          text: (c) => (busy.has(c.entity_id) ? "Envoi…" : isArmed(c.entity_id) ? "Toucher encore pour confirmer" : d === "scene" ? "Activer" : "Lancer"),
          run: (c) => runAction(c),
        },
      ]),
    );
  }
  return out.map((part) => ({ ...part, id }));
}

function infoRows(getInfos) {
  const list = h("dl", "infos");
  let built = "";
  return {
    el: list,
    update() {
      const infos = getInfos();
      const sig = infos.map((i) => i.name).join("|");
      if (sig !== built) {
        built = sig;
        list.replaceChildren();
        for (const info of infos) {
          const row = h("div", "info");
          row.append(h("dt", "", info.name), h("dd", "", ""));
          list.appendChild(row);
        }
      }
      [...list.children].forEach((row, i) => {
        const info = infos[i];
        setText(row.lastChild, info.value ?? formatWhen(info.time, timeZone));
      });
      list.hidden = !infos.length;
    },
  };
}

function sheetSig(key) {
  if (key.deviceId) {
    const d = devices.get(key.deviceId);
    if (!d) return "";
    return JSON.stringify([
      d.primary?.entity_id,
      d.primary?.can,
      d.primary?.dimmable,
      d.primary?.colorTemp,
      d.primary?.color,
      d.primary?.sources?.length,
      d.primary?.fanSpeeds?.length,
      d.roles,
      d.settings.map((x) => [x.entity_id, x.readOnly, x.options?.length]),
      d.infos.length,
    ]);
  }
  const c = controls.get(key.entityId);
  return c ? JSON.stringify([c.entity_id, c.readOnly, c.options?.length]) : "";
}

function buildSheet() {
  const dlg = $("sheet");
  const key = sheet.key;
  const device = key.deviceId ? devices.get(key.deviceId) : null;
  const single = key.entityId ? controls.get(key.entityId) : null;
  const primary = device ? device.primary : single;
  sheet.parts = [];
  sheet.sig = sheetSig(key);
  const box = h("div", "sheet-box");
  const head = h("header", "sheet-head");
  const mark = h("span", "tile-icon");
  mark.appendChild(icon(device?.kind === "oven" ? "oven" : DOMAIN_ICON[primary?.domain] || "gauge"));
  const titles = h("div", "sheet-titles");
  const title = h("h2", "", device ? device.name : single?.name || "");
  const sub = h("p", "sheet-sub", "");
  titles.append(title, sub);
  const close = button("sheet-close", null, "close");
  close.setAttribute("aria-label", "Fermer");
  close.addEventListener("click", closeSheet);
  head.append(mark, titles, close);
  box.appendChild(head);
  const body = h("div", "sheet-body");
  box.appendChild(body);

  sheet.parts.push({
    update(view) {
      const dev = key.deviceId ? devices.get(key.deviceId) : null;
      const c = ctrlOf(primary?.entity_id);
      const room = dev ? view.rooms.find((r) => r.id === dev.room)?.name : null;
      const desc = describe(dev, c, view);
      setText(sub, [room, desc.value].filter(Boolean).join(" · "));
      mark.parentElement.dataset.tone = desc.tone || "";
      head.classList.toggle("is-on", Boolean(desc.on));
    },
  });

  const tab = dedicatedViewFor(device);
  const quick = Boolean(tab);

  if (device?.kind === "oven") {
    const g = gauge("Four", "°", 0, 250, (v) => (v >= 220 ? "red" : v >= 120 ? "hot" : "green"));
    body.appendChild(g.el);
    sheet.parts.push({ update: (view) => g.update(view.oven?.on ? view.oven.temperature : null, view.oven?.on ? view.oven.programLabel || "En marche" : "Éteint") });
    const note = h("p", "sheet-note", "Commande dans l'onglet Cuisine (programme, température, durée).");
    body.appendChild(note);
  }

  const personalIds = new Set();
  if (device?.primary?.domain === "vacuum" && primary && !primary.readOnly) {
    // Ordre façon app Roborock : actions → mode → aspiration → débit d'eau / cycles / parcours.
    const id = primary.entity_id;
    const send = (service, data, opts) => command(ctrlOf(id), service, data, opts);
    const actions = actionsControl([
      { id, label: "Démarrer", icon: "play", visible: (c) => c.can.start, active: (c) => c.state === "cleaning", run: () => send("start", {}, { patch: { state: "cleaning", label: "En nettoyage" } }) },
      { id, label: "Pause", icon: "pause", visible: (c) => c.can.pause, active: (c) => c.state === "paused", run: () => send("pause", {}, { patch: { state: "paused", label: "En pause" } }) },
      { id, label: "Retour à la base", icon: "dock", visible: (c) => c.can.home, active: (c) => c.state === "returning", run: () => send("return_to_base", {}, { patch: { state: "returning", label: "Retour à la base" } }) },
    ]);
    body.appendChild(actions.el);
    sheet.parts.push({ ...actions, id });

    const roles = device.roles || { mode: null, mop: [] };
    if (roles.mode) {
      const part = modeControl(roles.mode, "Mode de nettoyage");
      body.appendChild(part.el);
      sheet.parts.push({ ...part, id: roles.mode });
      personalIds.add(roles.mode);
    }
    if (primary.can?.fan) {
      const fan = fanChoiceControl(id, roles.mode);
      body.appendChild(fan.el);
      sheet.parts.push({ ...fan, id });
    }
    for (const mopId of roles.mop || []) {
      const setting = device.settings.find((x) => x.entity_id === mopId);
      if (!setting) continue;
      const row = mopSettingControl(setting, roles.mode);
      body.appendChild(row.el);
      sheet.parts.push({ ...row, id: setting.entity_id });
      personalIds.add(setting.entity_id);
    }
    const mopHint = mopAvailabilityNote(device);
    if (mopHint) body.appendChild(note(mopHint));
  } else if (primary && !primary.readOnly) {
    for (const part of primaryControls(primary, { quick })) {
      body.appendChild(part.el);
      sheet.parts.push(part);
    }
  }

  // Réglages / infos avancés (voyant, NPD, entretien…) : onglet dédié s'il existe.
  const settings = (device ? device.settings : []).filter((s) => !personalIds.has(s.entity_id));
  if (!quick) {
    if (settings.length) {
      const group = h("section", "sheet-group");
      group.appendChild(h("h3", "", "Réglages"));
      for (const setting of settings) {
        const row = settingRow(setting);
        group.appendChild(row.el);
        sheet.parts.push(row);
      }
      body.appendChild(group);
    }
    if (device?.infos.length) {
      const group = h("section", "sheet-group");
      group.appendChild(h("h3", "", "Informations"));
      const rows = infoRows(() => devices.get(key.deviceId)?.infos || []);
      group.appendChild(rows.el);
      sheet.parts.push(rows);
      body.appendChild(group);
    }
  } else if (tab) {
    const viewMeta = VIEWS.find((v) => v.id === tab);
    let label = viewMeta?.label || "onglet dédié";
    if (tab === "robot" && current) {
      const robots = vacuumsOf(current);
      if (robots.length === 1) label = robots[0].name;
    }
    const more = button("sheet-more", `Réglages avancés · ${label}`);
    more.appendChild(icon("chevron"));
    more.addEventListener("click", () => {
      closeSheet();
      go(tab);
    });
    body.appendChild(more);
  }
  dlg.replaceChildren(box);
}

function updateSheet(view) {
  if (!sheet.open) return;
  const sig = sheetSig(sheet.key);
  if (!sig) {
    closeSheet();
    return;
  }
  if (sig !== sheet.sig) buildSheet();
  for (const part of sheet.parts) {
    if (part.id) {
      const c = ctrlOf(part.id);
      if (c) part.update(c);
    } else part.update(view);
  }
}

function openSheet(key) {
  if (!interactive()) return;
  sheet.key = key;
  sheet.open = true;
  sheet.openedAt = Date.now();
  buildSheet();
  const dlg = $("sheet");
  if (!dlg.open) dlg.showModal();
  updateSheet(current);
}

function closeSheet() {
  sheet.open = false;
  const dlg = $("sheet");
  if (dlg.open) dlg.close();
}

/* ---------- vues ---------- */

function section(title, span, children, extra, link, parent) {
  const node = h("section", span ? `section span-${span}` : "section");
  if (extra) node.classList.add(...extra.split(" "));
  if (title && link) {
    const head = h("div", "section-head");
    const more = button("section-link", link.label, null);
    more.appendChild(icon("chevron"));
    more.addEventListener("click", () => go(link.view));
    head.append(h("h2", "", title), more);
    node.appendChild(head);
  } else if (title) node.appendChild(h("h2", "", title));
  const grid = h("div", "tiles");
  for (const child of children) if (child) grid.appendChild(child.el || child);
  node.appendChild(grid);
  (parent || $("board")).appendChild(node);
  return node;
}

function heatingBlock(tall, { withChart = true } = {}) {
  const d = dial();
  const block = h("div", withChart ? "climate" : "climate climate-dial-only");
  block.append(d.el);
  parts.push(d);
  if (withChart) {
    const c = chart(tall);
    block.append(c.el);
    parts.push(c);
  }
  return block;
}

function planningTiles(view, withPlage) {
  const ids = view.heating.ids || {};
  const list = [];
  if (withPlage) {
    list.push(infoTile("calendar", "Plage en cours", (v) => ({ value: phaseUi(v.heating.phase)?.plage || "—", tone: v.heating.phase === "Soleil" ? "sun" : "moon" })));
    list.at(-1).el.classList.add("wide");
  }
  const soleilNow = (v) => v.heating.phase === "Soleil";
  const luneNow = (v) => v.heating.phase === "Lune";
  const present = PHASE_UI.Soleil;
  const absent = PHASE_UI.Lune;
  list.push(ids.soleil ? numberTile(ids.soleil, "sun", present.tile, "sun", soleilNow) : infoTile("sun", present.tile, (v) => ({ value: `${temp1(v.heating.soleil)}°`, sub: soleilNow(v) ? "En cours" : "", tone: "sun", on: soleilNow(v) })));
  list.push(ids.lune ? numberTile(ids.lune, "moon", absent.tile, "moon", luneNow) : infoTile("moon", absent.tile, (v) => ({ value: `${temp1(v.heating.lune)}°`, sub: luneNow(v) ? "En cours" : "", tone: "moon", on: luneNow(v) })));
  if (!withPlage) {
    const day = infoTile("calendar", "Jour travaillé", (v) => ({ value: v.heating.workday ? "Oui" : "Non", sub: v.heating.planning ? "Planning actif" : "Planning coupé", tone: "green" }));
    day.el.classList.add("wide");
    list.push(day);
  }
  if (interactive() && ids.planning) {
    const plan = planButton(ids.planning);
    parts.push(plan);
    list.push(plan);
  }
  return list;
}

function roomSections(view, { skipClimate, span, only }) {
  const rooms = view.rooms.filter((room) => only === "all" || room.id === only);
  for (const room of rooms) {
    const tiles = room.devices
      .map((id) => devices.get(id))
      .filter((d) => d && !(skipClimate && d.primary?.entity_id === view.heating?.ids?.climate))
      .map((d) => deviceTile(d));
    if (!tiles.length) continue;
    const width = span === "auto" ? (tiles.length >= 3 ? 2 : 1) : span;
    section(room.name, width, tiles, width === 1 ? "room narrow" : "room");
  }
}

function buildAccueil(view) {
  section("Chauffage", 2, [heatingBlock(false, { withChart: false })], "hero", { label: "Réglages", view: "chauffage" });
  const shown = new Set(availableViews(view).map((v) => v.id));
  for (const category of view.categories || []) {
    const tiles = category.devices
      .map((id) => devices.get(id))
      .filter((d) => d && d.primary?.entity_id !== view.heating?.ids?.climate)
      .map((d) => deviceTile(d));
    if (!tiles.length) continue;
    const width = tiles.length >= 3 ? 2 : 1;
    const target = CATEGORY_VIEW[category.id];
    const link = target && shown.has(target) ? { label: "Ouvrir", view: target } : null;
    section(category.name, width, tiles, width === 1 ? "room narrow" : "room", link);
  }
}

function selectMapRoom(id) {
  if (mapRoom === id) return;
  mapRoom = id;
  refresh();
}

function buildCarte(view) {
  const rooms = view.rooms || [];
  if (!rooms.some((room) => room.id === mapRoom)) mapRoom = rooms[0]?.id || null;

  const wrap = h("section", "section span-all carte-section");
  const panelBox = h("div", "panel carte-panel");

  const head = h("div", "carte-head");
  const titles = h("div", "panel-titles");
  titles.append(h("p", "panel-title", "Carte de la maison"), h("p", "panel-sub", "Touchez une pièce pour la sélectionner."));
  const modes = h("div", "carte-modes");
  modes.setAttribute("role", "group");
  modes.setAttribute("aria-label", "Mode d'affichage");
  for (const [id, label] of [
    ["plan", "2D"],
    ["iso", "3D iso"],
  ]) {
    const b = button("chip-btn", label);
    b.setAttribute("aria-pressed", mapMode === id ? "true" : "false");
    b.addEventListener("click", () => {
      if (mapMode === id) return;
      mapMode = id;
      refresh();
    });
    modes.appendChild(b);
  }
  head.append(titles, modes);
  panelBox.appendChild(head);

  const chips = h("nav", "room-chips");
  chips.setAttribute("aria-label", "Pièces");
  for (const room of rooms) {
    const b = button("chip-btn", room.name);
    b.setAttribute("aria-pressed", room.id === mapRoom ? "true" : "false");
    b.addEventListener("click", () => selectMapRoom(room.id));
    chips.appendChild(b);
  }
  if (rooms.length) {
    panelBox.appendChild(chips);
    queueMicrotask(() => chips.querySelector('[aria-pressed="true"]')?.scrollIntoView({ inline: "center", block: "nearest" }));
  }

  const stage = h("div", "carte-stage");
  const svg = s("svg", { class: "carte-svg", role: "img", "aria-label": "Plan de la maison" });
  renderHouseMap(svg, rooms, {
    mode: mapMode,
    selectedId: mapRoom,
    devices,
    onSelect: selectMapRoom,
  });
  stage.appendChild(svg);
  panelBox.appendChild(stage);
  wrap.appendChild(panelBox);
  $("board").appendChild(wrap);

  const selected = rooms.find((room) => room.id === mapRoom);
  if (selected) {
    const tiles = selected.devices.map((id) => devices.get(id)).filter(Boolean).map((d) => deviceTile(d));
    if (tiles.length) section(selected.name, "all", tiles, "room");
    else {
      const empty = h("section", "section span-all");
      empty.appendChild(h("p", "foot-note", `Aucun appareil dans ${selected.name}.`));
      $("board").appendChild(empty);
    }
  } else {
    const empty = h("section", "section span-all");
    empty.appendChild(h("p", "foot-note", "Les pièces apparaîtront dès que Home Assistant les expose."));
    $("board").appendChild(empty);
  }

  parts.push({
    update() {
      paintHouseMap(svg, rooms, { selectedId: mapRoom, devices });
    },
  });
}

function buildPieces(view) {
  const nav = h("nav", "room-chips");
  nav.setAttribute("aria-label", "Pièces");
  const choices = [{ id: "all", name: "Toutes" }, ...view.rooms];
  if (!choices.some((c) => c.id === roomFilter)) roomFilter = "all";
  for (const room of choices) {
    const b = button("chip-btn", room.name);
    b.setAttribute("aria-pressed", room.id === roomFilter ? "true" : "false");
    b.addEventListener("click", () => {
      roomFilter = room.id;
      refresh();
    });
    nav.appendChild(b);
  }
  const wrap = h("section", "section span-all");
  wrap.appendChild(nav);
  $("board").appendChild(wrap);
  roomSections(view, { skipClimate: false, span: roomFilter === "all" ? 0 : "all", only: roomFilter });
  if (!view.roomsFromAreas) {
    const note = h("p", "foot-note", "Pièces regroupées automatiquement. Les zones de Home Assistant seront utilisées dès qu'elles sont lisibles.");
    const box = h("section", "section span-all");
    box.appendChild(note);
    $("board").appendChild(box);
  }
}

function buildChauffage(view) {
  section("Salon", 2, [heatingBlock(true)], "hero");
  section("Présent et absent", 1, planningTiles(view, true));
  const climateId = view.heating.ids?.climate;
  const device = [...devices.values()].find((d) => d.primary?.entity_id === climateId);
  const skip = new Set(Object.values(view.heating.ids || {}));
  const list = [];
  for (const setting of device?.settings || []) {
    if (skip.has(setting.entity_id)) continue;
    list.push(controlTile(setting.entity_id, { name: setting.name }));
  }
  list.push(infoTile("calendar", "Planning auto", (v) => ({ value: v.heating.planning ? "Actif" : "Coupé", tone: v.heating.planning ? "green" : "off", on: v.heating.planning })));
  list.push(infoTile("calendar", "Jour travaillé", (v) => ({ value: v.heating.workday ? "Oui" : "Non", tone: "green" })));
  section("Réglages", 1, list);
}

/* ---------- onglets par équipement ---------- */

const vacuumsOf = (view) => (view.devices || []).filter((d) => d.primary?.domain === "vacuum");
const lightsOf = (view) => (view.devices || []).filter((d) => d.primary?.domain === "light");
function kitchenOf(view) {
  const kitchenRooms = new Set((view.rooms || []).filter((r) => /cuisine|kitchen/i.test(r.name)).map((r) => r.id));
  return (view.devices || []).filter((d) => d.category === "cuisine" || kitchenRooms.has(d.room));
}

function availableViews(view) {
  const robots = vacuumsOf(view);
  return VIEWS.filter((v) => {
    if (v.id === "robot") return robots.length > 0;
    if (v.id === "lumiere") return lightsOf(view).length > 0;
    if (v.id === "cuisine") return kitchenOf(view).length > 0;
    return true;
  }).map((v) => (v.id === "robot" && robots.length === 1 ? { ...v, label: robots[0].name } : v));
}

/** Rattache un contrôle de feuille (mis à jour avec l'état d'une entité) au rendu du tableau. */
function bound(part, id) {
  parts.push({
    update() {
      const c = ctrlOf(id);
      if (c) part.update(c);
    },
  });
  return part.el;
}

function panel(title, span, nodes, extra, link, parent) {
  const node = section(title, span, [], extra ? `panel-section ${extra}` : "panel-section", link, parent);
  const box = node.querySelector(".tiles");
  box.className = "panel";
  for (const child of nodes) if (child) box.appendChild(child.el || child);
  return node;
}

function group(title, nodes) {
  const g = h("div", "panel-group");
  if (title) g.appendChild(h("h3", "", title));
  for (const child of nodes) if (child) g.appendChild(child);
  return g;
}

function note(text) {
  const p = h("p", "panel-note", text);
  return p;
}

/** Message si HA n'expose pas (ou a désactivé) débit d'eau / cycles / parcours. */
function mopAvailabilityNote(device) {
  const roles = device?.roles || {};
  const mop = roles.mop || [];
  const missing = roles.mopMissing || [];
  if (roles.mopBridge === "q10") return null;
  if (mop.length) {
    if (!missing.length) return null;
    const names = missing.map((m) => m.name).filter(Boolean).join(", ");
    return names
      ? `Activez aussi dans Home Assistant : ${names} (Paramètres → Appareils → ${device.name} → entités désactivées).`
      : null;
  }
  if (missing.length) {
    const names = missing.map((m) => `« ${m.name} »`).join(", ");
    return `Débit d'eau / cycles / parcours : activez ${names} dans Home Assistant (Paramètres → Appareils → ${device.name} → afficher les entités désactivées).`;
  }
  return "Débit d'eau, cycles et parcours ne sont pas exposés par Home Assistant pour ce robot (souvent désactivés ou absents de l'intégration). Vérifiez Paramètres → Appareils → Robot → entités.";
}

function headRow(glyph, name) {
  const head = h("div", "panel-head");
  const mark = h("span", "tile-icon");
  mark.appendChild(icon(glyph));
  const titles = h("div", "panel-titles");
  const title = h("p", "panel-title", name);
  const sub = h("p", "panel-sub", "");
  titles.append(title, sub);
  head.append(mark, titles);
  return { el: head, mark, title, sub };
}

/* ----- robot ----- */

const MODE_ICON = { vacuum: "wind", vac: "wind", mop: "drop", vac_and_mop: "both", vacuum_and_mop: "both", mop_after_vacuum: "both" };

const FAN_ICON = {
  off: "power",
  quiet: "volume",
  balanced: "fan",
  turbo: "wind",
  max: "gauge",
  max_plus: "sparkle",
};

const WATER_ICON = {
  off: "power",
  arrêt: "power",
  arret: "power",
  min: "drop",
  slight: "drop",
  mild: "drop",
  low: "drop",
  faible: "drop",
  léger: "drop",
  leger: "drop",
  medium: "drops",
  moderate: "drops",
  standard: "drops",
  moyen: "drops",
  high: "drops",
  intense: "drops",
  max: "drops",
  élevé: "drops",
  eleve: "drops",
};

const CYCLE_ICON = {
  "1": "cycle1",
  once: "cycle1",
  one: "cycle1",
  "×1": "cycle1",
  x1: "cycle1",
  "2": "cycle2",
  twice: "cycle2",
  two: "cycle2",
  "×2": "cycle2",
  x2: "cycle2",
  "3": "cycle3",
  three_times: "cycle3",
  "×3": "cycle3",
  x3: "cycle3",
};

const ROUTE_ICON = {
  fast: "path_fast",
  rapide: "path_fast",
  daily: "vacuum",
  standard: "vacuum",
  "équilibré": "vacuum",
  equilibre: "vacuum",
  fine: "path_fine",
  deep: "path_fine",
  profond: "path_fine",
  deep_plus: "sparkle",
  "profond+": "sparkle",
  custom: "tune",
  smart_mode: "sparkle",
  intelligent: "sparkle",
};

function choiceIcon(value, map, fallback = "tune") {
  const key = String(value ?? "").trim().toLowerCase();
  return map[key] || map[String(value ?? "").trim()] || fallback;
}

function vacuumSelectIcon(setting, value) {
  const v = String(value ?? "").trim().toLowerCase();
  if (MODE_ICON[v]) return MODE_ICON[v];
  const hay = `${setting?.entity_id || ""} ${setting?.name || ""}`.toLowerCase();
  if (/maison_q10_water|mop_intensity|water_box|water_flow|water_level|intensit|d[eé]bit/.test(hay)) {
    return choiceIcon(value, WATER_ICON, "drop");
  }
  if (/maison_q10_cycles|cleaning_cycles|cycles_de_nettoyage|clean_count|\bcycles\b/.test(hay)) {
    return choiceIcon(value, CYCLE_ICON, "refresh");
  }
  if (/maison_q10_route|mop_mode|mop_route|cleaning_route|parcours|mode_de_la_serpill/.test(hay)) {
    return choiceIcon(value, ROUTE_ICON, "map");
  }
  const opts = (setting?.options || []).map((o) => String(typeof o === "string" ? o : o?.value ?? "").toLowerCase());
  if (opts.some((o) => WATER_ICON[o])) return choiceIcon(value, WATER_ICON, "drop");
  if (opts.some((o) => CYCLE_ICON[o])) return choiceIcon(value, CYCLE_ICON, "refresh");
  if (opts.some((o) => ROUTE_ICON[o])) return choiceIcon(value, ROUTE_ICON, "map");
  return "tune";
}

/** Mode parent : aspiration utile seulement si le robot aspire. */
function modeHasVacuum(state) {
  const s = String(state || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
  if (!s || s === "unknown" || s === "unavailable") return true;
  // Serpillière seule → pas d'aspiration.
  if (s === "mop" || s === "serpilliere" || s === "serpilliére") return false;
  if (/^serpill/.test(s) && !/aspir|vac/.test(s)) return false;
  return true;
}

/** Mode parent : eau / cycles / parcours seulement si la serpillière est active. */
function modeHasMop(state) {
  const s = String(state || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
  if (!s || s === "unknown" || s === "unavailable") return true;
  // Aspirateur seul → pas de réglages serpillière.
  if (s === "vacuum" || s === "vac" || s === "aspirateur") return false;
  if (/^aspir/.test(s) && !/serpill|mop/.test(s)) return false;
  return true;
}

function modeState(modeId) {
  if (!modeId) return null;
  return ctrlOf(modeId)?.state ?? null;
}

/** Boutons icône + label (comme le mode aspirateur / serpillière). */
function choiceControl(label, opts) {
  const wrap = h("div", "field");
  wrap.appendChild(h("div", "field-head", label));
  const row = h("div", "mode-row");
  wrap.appendChild(row);
  let built = "";
  const buttons = new Map();
  return {
    el: wrap,
    update(ctrl) {
      // visibility:hidden (pas display:none) : la place reste, la popup ne saute pas.
      const show = opts.visible ? opts.visible(ctrl) !== false : true;
      wrap.classList.toggle("is-dormant", !show);
      wrap.setAttribute("aria-hidden", show ? "false" : "true");
      const list = opts.options(ctrl) || [];
      const sig = list.map((o) => `${o.value}:${o.label}:${opts.iconOf?.(o.value) || ""}`).join("|");
      if (sig !== built) {
        built = sig;
        row.replaceChildren();
        buttons.clear();
        for (const o of list) {
          const b = button("mode-btn", o.label, opts.iconOf?.(o.value) || "tune");
          b.addEventListener("click", () => opts.send(o.value));
          buttons.set(o.value, b);
          row.appendChild(b);
        }
      }
      const now = opts.current(ctrl);
      const busyId = opts.busyId?.(ctrl) || ctrl?.entity_id;
      for (const [v, b] of buttons) {
        b.setAttribute("aria-pressed", v === now ? "true" : "false");
        b.disabled = !show || !ctrl?.available || busy.has(busyId) || !interactive();
      }
    },
  };
}

function modeControl(id, label) {
  return choiceControl(label, {
    options: (c) => c.options || [],
    current: (c) => c.state,
    busyId: () => id,
    iconOf: (value) => choiceIcon(value, MODE_ICON, "tune"),
    send: (option) => command(ctrlOf(id), "select_option", { option }, { patch: { state: option } }),
  });
}

function mopSettingControl(setting, modeId = null) {
  const id = setting.entity_id;
  return choiceControl(setting.name, {
    options: (c) => c.options || setting.options || [],
    current: (c) => c.state,
    busyId: () => id,
    iconOf: (value) => vacuumSelectIcon(setting, value),
    visible: () => !modeId || modeHasMop(modeState(modeId)),
    send: (option) => command(ctrlOf(id), "select_option", { option }, { patch: { state: option } }),
  });
}

function fanChoiceControl(vacuumId, modeId = null) {
  return choiceControl("Puissance d'aspiration", {
    options: (c) => c.fanSpeeds || [],
    current: (c) => c.fanSpeed,
    busyId: () => vacuumId,
    iconOf: (value) => choiceIcon(value, FAN_ICON, "fan"),
    visible: () => !modeId || modeHasVacuum(modeState(modeId)),
    send: (v) => command(ctrlOf(vacuumId), "set_fan_speed", { fan_speed: v }, { patch: { fanSpeed: v } }),
  });
}

function robotHero(devId) {
  const dev = devices.get(devId);
  const id = dev.primary.entity_id;
  const box = h("div", "robot-hero");
  const head = headRow("vacuum", dev.name);
  const big = h("p", "robot-state", "—");
  const bar = h("span", "bar");
  const fill = h("i");
  bar.appendChild(fill);
  box.append(head.el, big, bar);
  parts.push({
    update(view) {
      const d = devices.get(devId);
      const c = ctrlOf(id);
      if (!d || !c) return;
      const desc = describe(d, c, view);
      setText(big, c.label);
      const info = (name) => d.infos.find((i) => i.name === name)?.value;
      const progress = c.state === "cleaning" || c.state === "paused" ? info("Progression du nettoyage") : null;
      setText(head.sub, [Number.isFinite(num(c.battery ?? d.battery)) ? `Batterie ${zero.format(c.battery ?? d.battery)} %` : "", info("État"), progress ? `Avancement ${progress}` : ""].filter(Boolean).join(" · "));
      box.dataset.tone = desc.tone || "";
      box.classList.toggle("is-on", Boolean(desc.on));
      box.classList.toggle("is-busy", busy.has(id));
      fill.style.width = `${clamp(num(c.battery ?? d.battery) || 0, 0, 100)}%`;
    },
  });
  if (interactive()) {
    const actions = actionsControl([
      { id, label: "Démarrer", icon: "play", visible: (c) => c.can.start, active: (c) => c.state === "cleaning", run: () => command(ctrlOf(id), "start", {}, { patch: { state: "cleaning", label: "En nettoyage" } }) },
      { id, label: "Pause", icon: "pause", visible: (c) => c.can.pause, active: (c) => c.state === "paused", run: () => command(ctrlOf(id), "pause", {}, { patch: { state: "paused", label: "En pause" } }) },
      { id, label: "Retour à la base", icon: "dock", visible: (c) => c.can.home, active: (c) => c.state === "returning", run: () => command(ctrlOf(id), "return_to_base", {}, { patch: { state: "returning", label: "Retour à la base" } }) },
      { id, label: "Où es-tu ?", icon: "locate", visible: (c) => c.can.locate, run: () => command(ctrlOf(id), "locate", {}, { done: "Le robot sonne." }) },
    ]);
    box.appendChild(bound(actions, id));
  }
  return box;
}

function robotMap(devId) {
  const dev = devices.get(devId);
  const id = dev.primary.entity_id;
  const wrap = h("div", "robot-map");
  const frame = h("div", "map-frame");
  const img = h("img");
  img.alt = `Carte de ${dev.name}`;
  img.decoding = "async";
  img.addEventListener("load", () => frame.classList.remove("is-empty"));
  img.addEventListener("error", () => frame.classList.add("is-empty"));
  frame.append(img, h("p", "map-empty", "Carte indisponible pour le moment"));
  wrap.appendChild(frame);
  const picks = roomPicks.get(devId) || new Set();
  roomPicks.set(devId, picks);
  const chips = h("div", "chips room-picks");
  const cta = button("big-btn clean-btn", "Choisissez des pièces", "play");
  const hintText = h("p", "panel-note", "");
  const live = interactive();
  if (live) wrap.append(h("div", "field-head", "Nettoyer seulement"), chips, cta);
  wrap.appendChild(hintText);
  let built = "";
  const chipButtons = new Map();
  cta.addEventListener("click", () => {
    const c = ctrlOf(id);
    const chosen = (c?.areas || []).filter((a) => picks.has(a.id));
    if (!chosen.length) return;
    command(c, "clean_area", { cleaning_area_id: chosen.map((a) => a.id) }, { patch: { state: "cleaning", label: "En nettoyage" }, done: `C'est parti : ${chosen.map((a) => a.name).join(", ")}.` }).then((ok) => {
      if (ok) picks.clear();
    });
  });
  parts.push({
    update() {
      const d = devices.get(devId);
      const c = ctrlOf(id);
      if (!d || !c) return;
      if (d.map) {
        frame.hidden = false;
        const moving = c.state === "cleaning" || c.state === "returning";
        const src = `api/image?id=${encodeURIComponent(d.map.entity_id)}&v=${encodeURIComponent(d.map.version)}${moving ? `&t=${Math.floor(Date.now() / 20000)}` : ""}`;
        if (img.getAttribute("src") !== src) img.setAttribute("src", src);
      } else frame.hidden = true;
      const areas = c.areas || [];
      const sig = areas.map((a) => a.id).join("|");
      if (sig !== built) {
        built = sig;
        chips.replaceChildren();
        chipButtons.clear();
        for (const area of areas) {
          const b = button("chip-btn", area.name);
          b.addEventListener("click", () => {
            if (picks.has(area.id)) picks.delete(area.id);
            else picks.add(area.id);
            refresh();
          });
          chipButtons.set(area.id, b);
          chips.appendChild(b);
        }
      }
      for (const [areaId, b] of chipButtons) {
        b.setAttribute("aria-pressed", picks.has(areaId) ? "true" : "false");
        b.disabled = !c.available || busy.has(id);
      }
      for (const areaId of [...picks]) if (!areas.some((a) => a.id === areaId)) picks.delete(areaId);
      const n = picks.size;
      cta.querySelector("span").textContent = busy.has(id) ? "Envoi…" : n ? `Nettoyer ${n} pièce${n > 1 ? "s" : ""}` : "Choisissez des pièces";
      cta.disabled = !n || !c.can.area || !c.available || busy.has(id);
      chips.hidden = cta.hidden = !areas.length;
      let text = "";
      if (!areas.length) {
        text = c.areasKnown
          ? `Nettoyage pièce par pièce indisponible : Home Assistant ne voit aucun segment de carte pour ${d.name} (souvent le cas du Roborock Q10). Utilisez « Démarrer » pour toute la maison. Si HA affiche plus tard des segments : Paramètres → Entités → ${d.name} → roue dentée → Associer aux zones.`
          : "Nettoyage par pièce : Home Assistant n'a pas encore fourni les pièces du robot.";
      } else if (!c.can.area) text = "Ce robot n'annonce pas le nettoyage par pièce dans Home Assistant.";
      setText(hintText, text);
      hintText.hidden = !text;
    },
  });
  return wrap;
}

function buildRobot(view) {
  const list = vacuumsOf(view);
  if (!list.length) return;
  if (!list.some((d) => d.id === robotPick)) robotPick = list[0].id;
  if (list.length > 1) {
    const nav = h("nav", "room-chips");
    nav.setAttribute("aria-label", "Robots");
    for (const d of list) {
      const b = button("chip-btn", d.name);
      b.setAttribute("aria-pressed", d.id === robotPick ? "true" : "false");
      b.addEventListener("click", () => {
        robotPick = d.id;
        refresh();
      });
      nav.appendChild(b);
    }
    const wrap = h("section", "section span-all");
    wrap.appendChild(nav);
    $("board").appendChild(wrap);
  }
  const dev = devices.get(robotPick);
  const id = dev.primary.entity_id;
  const live = interactive();

  // Deux piles (div, pas section) : le principal ne partage plus la hauteur de Réglages.
  // [ Principal ] [ Réglages ]
  // [ Nettoyage ] [ Carte    ]
  const left = h("div", "robot-stack");
  const right = h("div", "robot-stack");
  $("board").append(left, right);

  panel(null, null, [robotHero(dev.id)], "hero", null, left);

  const used = new Set();
  const roles = dev.roles || { mode: null, mop: [] };
  for (const mopId of roles.mop || []) used.add(mopId);
  if (roles.mode) used.add(roles.mode);
  const rows = dev.settings.filter((x) => !used.has(x.entity_id)).map((setting) => {
    const row = settingRow(setting);
    return bound(row, setting.entity_id);
  });
  if (rows.length && live) panel("Réglages", null, rows, null, null, right);

  const cleaning = [];
  if (roles.mode) cleaning.push(bound(modeControl(roles.mode, "Mode de nettoyage"), roles.mode));
  if (dev.primary.can?.fan) {
    cleaning.push(bound(fanChoiceControl(id, roles.mode), id));
  }
  for (const mopId of roles.mop) {
    const setting = dev.settings.find((x) => x.entity_id === mopId);
    if (!setting) continue;
    cleaning.push(bound(mopSettingControl(setting, roles.mode), setting.entity_id));
  }
  if (!roles.mode && !roles.mop.length) cleaning.push(note("Le choix aspirateur ou serpillière n'est pas exposé par Home Assistant pour ce robot."));
  const mopHint = mopAvailabilityNote(dev);
  if (mopHint) cleaning.push(note(mopHint));
  if (!dev.primary.can?.fan) cleaning.push(note("La puissance d'aspiration n'est pas réglable depuis Home Assistant."));
  if (live && cleaning.length) panel("Nettoyage", null, cleaning, null, null, left);

  panel("Carte et pièces", null, [robotMap(dev.id)], null, null, right);

  const wear = infoRows(() => devices.get(dev.id)?.maintenance || []);
  parts.push(wear);
  const last = infoRows(() => devices.get(dev.id)?.infos || []);
  parts.push(last);
  panel("Entretien et historique", "all", [dev.maintenance?.length ? group("Usure des pièces", [wear.el]) : null, group("Nettoyages", [last.el])]);
}

/* ----- lumières ----- */

function lightCard(devId) {
  const dev = devices.get(devId);
  const id = dev.primary.entity_id;
  const box = h("div", "light-card");
  const head = headRow("bulb", dev.name);
  box.appendChild(head.el);
  parts.push({
    update(view) {
      const d = devices.get(devId);
      const c = ctrlOf(id);
      if (!d || !c) return;
      const room = view.rooms.find((r) => r.id === d.room)?.name;
      setText(head.sub, [room, c.on && c.brightness ? `${c.label} · ${c.brightness} %` : c.label].filter(Boolean).join(" · "));
      box.classList.toggle("is-on", c.on);
      box.classList.toggle("is-off-line", !c.available);
      head.mark.parentElement.dataset.tone = c.on ? "sun" : "off";
    },
  });
  if (interactive()) {
    for (const part of primaryControls(dev.primary)) box.appendChild(bound(part, id));
    for (const setting of dev.settings) box.appendChild(bound(settingRow(setting), setting.entity_id));
  }
  return box;
}

function allLights(list) {
  const box = h("div", "all-lights");
  const count = h("p", "panel-title", "—");
  box.appendChild(count);
  const ids = list.map((d) => d.primary.entity_id);
  const run = async (on) => {
    const targets = ids.map(ctrlOf).filter((c) => c && c.available && c.on !== on);
    if (!targets.length) {
      toast(on ? "Tout est déjà allumé." : "Tout est déjà éteint.");
      return;
    }
    for (const c of targets) await command(c, on ? "turn_on" : "turn_off", {}, { patch: { on, state: on ? "on" : "off", label: on ? "Allumée" : "Éteinte" } });
  };
  let allOn = null;
  let allOff = null;
  if (interactive()) {
    const row = h("div", "actions");
    allOn = button("big-btn", "Tout allumer", "sun");
    allOff = button("big-btn", "Tout éteindre", "power");
    allOn.addEventListener("click", () => run(true));
    allOff.addEventListener("click", () => run(false));
    row.append(allOn, allOff);
    box.appendChild(row);
  }
  parts.push({
    update() {
      const ctrls = ids.map(ctrlOf).filter(Boolean);
      const on = ctrls.filter((c) => c.on).length;
      const off = ctrls.filter((c) => !c.available).length;
      setText(count, `${on} allumée${on > 1 ? "s" : ""} sur ${ctrls.length}${off ? ` · ${off} indisponible${off > 1 ? "s" : ""}` : ""}`);
      const anyBusy = ids.some((x) => busy.has(x));
      if (allOn) allOn.disabled = anyBusy || !ctrls.some((c) => c.available && !c.on);
      if (allOff) allOff.disabled = anyBusy || !ctrls.some((c) => c.available && c.on);
    },
  });
  return box;
}

function buildLumiere(view) {
  const list = lightsOf(view);
  panel("Toutes les lumières", "all", [allLights(list)]);
  for (const dev of list) panel(null, list.length === 1 ? 2 : 1, [lightCard(dev.id)], "light-section");
}

/* ----- cuisine ----- */

const norm = (v) => String(v || "").toLowerCase().replace(/[_-]+/g, " ").trim();
const programOf = (raw) => PROGRAMS.find((p) => p.keys.some((k) => norm(k) === norm(raw))) || null;

function ovenHero(devId) {
  const box = h("div", "oven-hero");
  const g = gauge("Four", "°", 0, 250, (v) => (v >= 220 ? "red" : v >= 120 ? "hot" : "green"));
  const side = h("div", "oven-side");
  const program = h("p", "oven-program", "—");
  const line = h("p", "panel-sub", "");
  const left = h("p", "oven-left", "");
  const flags = h("div", "flags");
  const flagEls = ["Préchauffage", "Vapeur", "Sécurité enfant", "Commande à distance"].map((name) => {
    const f = h("span", "flag", name);
    flags.appendChild(f);
    return f;
  });
  side.append(program, line, left, flags);
  box.append(g.el, side);
  const dev = devices.get(devId);
  if (interactive() && dev?.settings?.length) {
    const rows = h("div", "oven-controls");
    for (const setting of dev.settings) rows.appendChild(bound(settingRow(setting), setting.entity_id));
    box.appendChild(rows);
  }

  const startPanel = h("div", "oven-start");
  const progChips = h("div", "chips oven-prog-picks");
  const progButtons = new Map();
  let pickProgram = "10";
  let pickTemp = 180;
  let pickDuration = 30;
  let pickPreheat = true;
  for (const p of OVEN_START_PROGRAMS) {
    const b = button("chip-btn", p.label);
    b.addEventListener("click", () => {
      pickProgram = p.value;
      refresh();
    });
    progButtons.set(p.value, b);
    progChips.appendChild(b);
  }
  const tempField = h("label", "oven-field");
  tempField.append(h("span", "", "Température"), Object.assign(h("input"), { type: "number", min: "50", max: "240", step: "5", value: String(pickTemp) }));
  const tempInput = tempField.querySelector("input");
  tempInput.addEventListener("change", () => {
    const v = Number(tempInput.value);
    if (Number.isFinite(v)) pickTemp = Math.min(240, Math.max(50, Math.round(v)));
    tempInput.value = String(pickTemp);
  });
  const durField = h("label", "oven-field");
  durField.append(h("span", "", "Durée (min)"), Object.assign(h("input"), { type: "number", min: "0", max: "600", step: "5", value: String(pickDuration) }));
  const durInput = durField.querySelector("input");
  durInput.addEventListener("change", () => {
    const v = Number(durInput.value);
    if (Number.isFinite(v)) pickDuration = Math.min(600, Math.max(0, Math.round(v)));
    durInput.value = String(pickDuration);
  });
  const preheatBtn = button("chip-btn", "Préchauffage");
  preheatBtn.addEventListener("click", () => {
    pickPreheat = !pickPreheat;
    refresh();
  });
  const startBtn = button("big-btn clean-btn", "Démarrer le four", "play");
  const stopBtn = button("big-btn", "Arrêter", "pause");
  const ovenCtrl = () => {
    const id = current?.oven?.powerId;
    if (!id) return null;
    return { entity_id: id, name: "Four", available: current?.oven?.presence === "ok" };
  };
  startBtn.addEventListener("click", () => {
    const c = ovenCtrl();
    if (!c) return;
    armOrRun(c, () =>
      command(
        c,
        "start",
        { temperature: pickTemp, program: pickProgram, duration: pickDuration || undefined, preheat: pickPreheat },
        { confirm: true, done: "Four démarré." },
      ),
    );
  });
  stopBtn.addEventListener("click", () => {
    const c = ovenCtrl();
    if (!c) return;
    armOrRun(c, () => command(c, "stop", {}, { confirm: true, done: "Four arrêté." }));
  });
  const fields = h("div", "oven-fields");
  fields.append(tempField, durField, preheatBtn);
  startPanel.append(h("div", "field-head", "Lancer un programme"), progChips, fields, h("div", "oven-actions", startBtn, stopBtn));
  if (interactive()) box.appendChild(startPanel);

  const hintText = note("");
  box.appendChild(hintText);
  parts.push({
    update(view) {
      const o = view.oven || {};
      g.update(o.on ? o.temperature : null, o.on ? `consigne ${temp0(o.target)}°` : "Éteint");
      const p = programOf(o.program);
      setText(program, o.on ? p?.name || o.programLabel || "En marche" : o.presence === "unavailable" ? "Indisponible" : "Éteint");
      setText(line, o.on ? [p?.heat, o.target != null ? `${temp0(o.target)} °C demandés` : ""].filter(Boolean).join(" · ") : "Aucune cuisson en cours");
      setText(left, o.on && o.remainingMin != null ? `Encore ${formatMinutes(o.remainingMin)}` : "");
      left.hidden = !(o.on && o.remainingMin != null);
      const states = [o.preheating, o.steam, o.childLock, o.remote === true];
      flagEls.forEach((f, i) => f.classList.toggle("is-on", Boolean(states[i])));
      box.classList.toggle("is-on", Boolean(o.on));

      const id = o.powerId;
      const can = interactive() && o.canControl && id;
      startPanel.hidden = !can;
      if (can) {
        for (const [value, b] of progButtons) b.setAttribute("aria-pressed", value === pickProgram ? "true" : "false");
        preheatBtn.setAttribute("aria-pressed", pickPreheat ? "true" : "false");
        const busyOven = busy.has(id);
        const armedOven = isArmed(id);
        startBtn.disabled = busyOven || o.remote !== true || o.presence !== "ok";
        stopBtn.disabled = busyOven || !o.on;
        setText(startBtn.querySelector("span") || startBtn, busyOven ? "Envoi…" : armedOven ? "Toucher encore pour confirmer" : "Démarrer le four");
        setText(stopBtn.querySelector("span") || stopBtn, busyOven ? "Envoi…" : armedOven ? "Toucher encore pour confirmer" : "Arrêter");
      }

      let text = "";
      if (!can) {
        text = (devices.get(devId)?.settings || []).some((x) => !x.readOnly)
          ? ""
          : "Affichage seulement : pas encore de commande four côté Maison.";
      } else if (o.remote !== true) {
        text = "Activez la commande à distance sur le four (bouton Wi‑Fi → hOn) pour démarrer depuis Maison.";
      }
      setText(hintText, text);
      hintText.hidden = !text;
    },
  });
  return box;
}

function ovenSchedule() {
  const box = h("div", "schedule");
  const bar = h("div", "schedule-bar");
  const fill = h("i");
  bar.appendChild(fill);
  const ends = h("div", "schedule-ends");
  const from = h("span", "", "—");
  const to = h("span", "", "—");
  ends.append(from, to);
  const rows = infoRows(() => {
    const o = current?.oven || {};
    const list = [];
    if (o.start) list.push({ name: o.on ? "Début" : "Dernier début", time: o.start });
    if (o.end) list.push({ name: o.on ? "Fin prévue" : "Dernière fin", time: o.end });
    if (o.durationMin != null) list.push({ name: "Durée du programme", value: formatMinutes(o.durationMin) });
    list.push({ name: "Départ différé", value: o.delayMin ? formatMinutes(o.delayMin) : "Aucun" });
    if (o.on && o.remainingMin != null) list.push({ name: "Temps restant", value: formatMinutes(o.remainingMin) });
    return list;
  });
  box.append(bar, ends, rows.el);
  parts.push(rows);
  parts.push({
    update(view) {
      const o = view.oven || {};
      const t0 = Date.parse(o.start || "");
      const t1 = Date.parse(o.end || "");
      const ok = o.on && Number.isFinite(t0) && Number.isFinite(t1) && t1 > t0;
      const ratio = ok ? clamp((Date.now() - t0) / (t1 - t0), 0, 1) : o.on ? 0 : 1;
      fill.style.width = `${Math.round(ratio * 100)}%`;
      bar.classList.toggle("is-on", Boolean(o.on));
      setText(from, Number.isFinite(t0) ? formatTime(new Date(t0), timeZone) : "—");
      setText(to, Number.isFinite(t1) ? formatTime(new Date(t1), timeZone) : "—");
    },
  });
  return box;
}

/* Minuteur local à l'écran : il ne part pas vers Home Assistant. */
const TIMER_KEY = "maison.minuteur";
let timer = loadTimer();
let timerUI = null;
let audio = null;
let ringUntil = 0;

function loadTimer() {
  try {
    const t = JSON.parse(localStorage.getItem(TIMER_KEY) || "null");
    if (t && typeof t === "object" && (Number.isFinite(t.end) || Number.isFinite(t.left))) return { end: t.end ?? null, left: t.left ?? null, label: String(t.label || "").slice(0, 80) };
  } catch {
    /* stockage indisponible */
  }
  return { end: null, left: null, label: "" };
}
function saveTimer() {
  try {
    localStorage.setItem(TIMER_KEY, JSON.stringify(timer));
  } catch {
    /* stockage indisponible */
  }
}
function timerLeft() {
  if (timer.end) return Math.max(0, timer.end - Date.now());
  return timer.left ?? 0;
}
function unlockAudio() {
  try {
    audio = audio || new AudioContext();
    if (audio.state === "suspended") audio.resume();
  } catch {
    audio = null;
  }
}
function beep() {
  if (!audio) return;
  const now = audio.currentTime;
  for (const offset of [0, 0.25]) {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.0001, now + offset);
    gain.gain.exponentialRampToValueAtTime(0.4, now + offset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.18);
    osc.connect(gain).connect(audio.destination);
    osc.start(now + offset);
    osc.stop(now + offset + 0.2);
  }
}
function startTimer(minutes, label = "") {
  unlockAudio();
  timer = { end: Date.now() + minutes * 60_000, left: null, label };
  ringUntil = 0;
  saveTimer();
  toast(`Minuteur lancé : ${formatMinutes(minutes)}${label ? ` · ${label}` : ""}.`);
  timerTick();
}
function stopRing() {
  ringUntil = 0;
  timer = { end: null, left: null, label: "" };
  saveTimer();
  timerTick();
}
function timerAlert() {
  let bar = $("timer-alert");
  if (!bar) {
    bar = h("div", "timer-alert");
    bar.id = "timer-alert";
    bar.setAttribute("role", "alert");
    const text = h("p", "", "");
    const stop = button("big-btn", "Arrêter", "stop");
    stop.addEventListener("click", stopRing);
    bar.append(text, stop);
    document.body.appendChild(bar);
  }
  return bar;
}
function timerTick() {
  const left = timerLeft();
  if (timer.end && left <= 0) {
    timer = { end: null, left: 0, label: timer.label, done: true };
    ringUntil = Date.now() + 60_000;
    saveTimer();
    navigator.vibrate?.([300, 150, 300]);
  }
  const ringing = ringUntil > Date.now();
  if (ringing && Math.floor(Date.now() / 500) % 2 === 0) beep();
  if (!ringing && ringUntil) {
    ringUntil = 0;
    timer = { end: null, left: null, label: "" };
    saveTimer();
  }
  const bar = timerAlert();
  bar.classList.toggle("show", ringing);
  bar.querySelector("p").textContent = `Minuteur terminé${timer.label ? ` : ${timer.label}` : ""}`;
  if (timerUI) timerUI.update();
}

function clockText(ms) {
  const total = Math.ceil(ms / 1000);
  const hh = Math.floor(total / 3600);
  const mm = Math.floor((total % 3600) / 60);
  const ss = total % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return hh ? `${hh}:${pad(mm)}:${pad(ss)}` : `${pad(mm)}:${pad(ss)}`;
}

function kitchenTimer() {
  const box = h("div", "kitchen-timer");
  const big = h("p", "timer-big", "00:00");
  const label = h("p", "panel-sub", "");
  const presets = h("div", "chips");
  for (const m of TIMER_PRESETS) {
    const b = button("chip-btn", m >= 60 ? `${m / 60} h` : `${m} min`);
    b.addEventListener("click", () => startTimer(m));
    presets.appendChild(b);
  }
  const row = h("div", "actions");
  const minus = button("big-btn", "1 min", "minus");
  const plus = button("big-btn", "1 min", "plus");
  const play = button("big-btn", "Pause", "pause");
  const reset = button("big-btn", "Remise à zéro", "stop");
  minus.addEventListener("click", () => {
    if (timer.end) timer.end = Math.max(Date.now() + 1000, timer.end - 60_000);
    else if (timer.left) timer.left = Math.max(1000, timer.left - 60_000);
    saveTimer();
    timerTick();
  });
  plus.addEventListener("click", () => {
    unlockAudio();
    if (timer.end) timer.end += 60_000;
    else if (timer.left) timer.left += 60_000;
    else timer = { end: Date.now() + 60_000, left: null, label: "" };
    saveTimer();
    timerTick();
  });
  play.addEventListener("click", () => {
    unlockAudio();
    if (timer.end) timer = { end: null, left: timerLeft(), label: timer.label };
    else if (timer.left) timer = { end: Date.now() + timer.left, left: null, label: timer.label };
    saveTimer();
    timerTick();
  });
  reset.addEventListener("click", stopRing);
  row.append(minus, plus, play, reset);
  box.append(big, label, presets, row, note("Minuteur de cet écran : il sonne ici, sans passer par Home Assistant."));
  timerUI = {
    update() {
      const left = timerLeft();
      const running = Boolean(timer.end);
      const paused = !running && Boolean(timer.left);
      setText(big, clockText(left));
      setText(label, running ? (timer.label ? `En cours · ${timer.label}` : "En cours") : paused ? "En pause" : "Choisissez une durée");
      box.classList.toggle("is-on", running);
      box.classList.toggle("is-armed", ringUntil > Date.now());
      play.hidden = !running && !paused;
      play.querySelector("span").textContent = running ? "Pause" : "Reprendre";
      minus.disabled = !running && !paused;
      reset.disabled = !running && !paused && !ringUntil;
    },
  };
  timerUI.update();
  return box;
}

function programCatalog() {
  const grid = h("div", "prog-grid");
  const cards = PROGRAMS.map((p) => {
    const card = h("article", "prog-card");
    const top = h("div", "prog-top");
    top.append(h("p", "prog-name", p.name), h("span", "prog-badge", "En cours"));
    card.append(top, h("p", "prog-heat", `${p.heat} · ${p.temp}`), h("p", "prog-use", p.use), h("p", "prog-best", p.best === "—" ? "" : `Repère : ${p.best}`));
    grid.appendChild(card);
    return { card, p };
  });
  parts.push({
    update(view) {
      const now = view.oven?.on ? programOf(view.oven.program) : null;
      for (const { card, p } of cards) card.classList.toggle("is-on", p === now);
    },
  });
  return grid;
}

function dishGuide() {
  const box = h("div", "dish-guide");
  const chips = h("div", "room-chips");
  for (const [kind, name] of DISH_KINDS) {
    const b = button("chip-btn", name);
    b.setAttribute("aria-pressed", kind === dishFilter ? "true" : "false");
    b.addEventListener("click", () => {
      dishFilter = kind;
      refresh();
    });
    chips.appendChild(b);
  }
  const grid = h("div", "dish-grid");
  for (const dish of DISHES.filter((d) => dishFilter === "all" || d.kind === dishFilter)) {
    const card = h("article", "dish-card");
    const start = button("chip-btn timer-chip", `Minuteur ${formatMinutes(dish.minutes)}`, "timer");
    start.addEventListener("click", () => startTimer(dish.minutes, dish.name));
    card.append(h("p", "prog-name", dish.name), h("p", "prog-heat", `${dish.program} · ${dish.temp} °C · ${formatMinutes(dish.minutes)}`), h("p", "prog-use", dish.tip), start);
    grid.appendChild(card);
  }
  box.append(chips, grid, note("Repères indicatifs, four préchauffé : ajustez selon le plat et votre four."));
  return box;
}

function buildCuisine(view) {
  const list = kitchenOf(view);
  const oven = list.find((d) => d.kind === "oven");
  timerUI = null;
  if (oven) panel("Four", 2, [ovenHero(oven.id)], "hero");
  panel("Minuteur", 1, [kitchenTimer()], oven ? "tall" : "");
  if (oven) panel("Programmation", 2, [ovenSchedule()]);
  const others = list.filter((d) => d !== oven).map((d) => deviceTile(d));
  if (others.length) section("Autres appareils", 2, others);
  panel("Catalogue des programmes", "all", [programCatalog()]);
  panel("Idées de cuisson", "all", [dishGuide()]);
}

function structureSig(view) {
  return JSON.stringify([
    viewId,
    roomFilter,
    mapRoom,
    mapMode,
    robotPick,
    dishFilter,
    view.categories,
    view.devices.map((d) => [d.map?.entity_id, d.roles, d.maintenance?.map((m) => m.name), d.primary?.areas?.map((a) => a.id)]),
    interactive(),
    view.rooms,
    view.devices.map((d) => [d.id, d.name, d.primary?.entity_id, d.primary?.readOnly, d.primary?.can, d.settings.map((x) => [x.entity_id, x.readOnly]), d.infos.length > 0]),
    view.heating?.ids,
  ]);
}

function build(view) {
  const sig = structureSig(view);
  if (builtFor === sig) return;
  builtFor = sig;
  parts = [];
  timerUI = null;
  animate = false;
  const board = $("board");
  board.replaceChildren();
  board.className = viewId === "accueil" ? "cols-4" : viewId === "robot" ? "cols-robot" : viewId === "carte" ? "cols-carte" : "cols-3";
  board.dataset.view = viewId;
  if (viewId === "accueil") buildAccueil(view);
  else if (viewId === "carte") buildCarte(view);
  else if (viewId === "pieces") buildPieces(view);
  else if (viewId === "robot") buildRobot(view);
  else if (viewId === "lumiere") buildLumiere(view);
  else if (viewId === "cuisine") buildCuisine(view);
  else buildChauffage(view);
  document.documentElement.classList.toggle("lecture", !interactive());
  for (const b of $("views").querySelectorAll("button")) {
    b.setAttribute("aria-selected", b.dataset.view === viewId ? "true" : "false");
  }
}

/* ---------- rendu ---------- */

/** Sous-titre d’accueil : phrase simple, sans donnée technique. */
function homeSummary(view) {
  const heat = view.heating;
  if (!heat) return view.config?.location || "Maison";
  if (heat.mode === "off") return "Chauffage arrêté";
  if (heat.action === "heating" || heat.action === "preheating") return "Le salon chauffe";
  if (heat.phase === "Lune") return phaseUi("Lune").summary;
  if (heat.phase === "Soleil") return phaseUi("Soleil").summary;
  return view.config?.location || "Maison";
}

function paintStatus(view) {
  const map = {
    demo: ["Exemple", "demo"],
    live: ["En direct", "live"],
    connecting: ["Connexion", ""],
    reconnecting: ["Reconnexion", ""],
    auth: ["Jeton refusé", "bad"],
    down: ["Hors ligne", "bad"],
  };
  const [text, kind] = map[view.status] || ["—", "bad"];
  const el = $("status-pill");
  el.className = kind ? `status ${kind}` : "status";
  el.replaceChildren(h("span", "dot"), document.createTextNode(view.readonly ? `${text} · lecture seule` : text));
}

function index(view) {
  controls = new Map();
  devices = new Map();
  for (const device of view.devices || []) {
    devices.set(device.id, device);
    if (device.primary) controls.set(device.primary.entity_id, device.primary);
    for (const setting of device.settings) controls.set(setting.entity_id, setting);
  }
}

function paint(view) {
  if (!view || view.ready === false || !view.heating) {
    $("board").hidden = true;
    $("waiting").hidden = false;
    $("waiting-title").textContent = view?.status === "auth" ? "Jeton refusé" : view?.status === "down" ? "Hors ligne" : "Connexion";
    $("waiting-text").textContent = view?.error || "Lecture des états de la maison…";
    return;
  }
  $("waiting").hidden = true;
  $("board").hidden = false;
  timeZone = view.config?.timeZone || "Europe/Paris";
  tick();
  paintStatus(view);
  const heat = view.heating;
  const banner = $("banner");
  if (view.demo) {
    const bits = [`Données d'exemple, export du ${formatStamp(view.exportedAt, timeZone)}. Les commandes ne partent pas vers Home Assistant.`];
    if (heat.ambientIllustrative) bits.push("Ambiante et courbe illustrées.");
    banner.textContent = bits.join(" ");
    banner.hidden = false;
  } else {
    banner.hidden = true;
  }
  $("summary").textContent = homeSummary(view);
  buildNav(view);
  build(view);
  for (const part of parts) part.update(view);
  updateSheet(view);
  animate = true;
  document.title = `Maison · ${temp1(heat.ambient)}°`;
  document.documentElement.dataset.ready = "1";
}

function refresh() {
  if (current) paint(current);
}

function onView(view) {
  if (!view || typeof view !== "object") return;
  current = view;
  index(view);
  reconcile();
  paint(view);
}

/* ---------- démarrage ---------- */

function go(id) {
  if (viewId === id) return;
  viewId = id;
  history.replaceState(null, "", `#${id}`);
  refresh();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function buildNav(view) {
  const list = view ? availableViews(view) : VIEWS.filter((v) => ["accueil", "carte", "chauffage", "pieces"].includes(v.id) || v.id === viewId);
  const sig = JSON.stringify(list);
  if (view && !list.some((v) => v.id === viewId)) {
    viewId = "accueil";
    history.replaceState(null, "", "#accueil");
  }
  if (sig === navSig) return;
  navSig = sig;
  const nav = $("views");
  nav.replaceChildren();
  nav.style.setProperty("--n", String(list.length));
  for (const item of list) {
    const b = button("", item.label, item.icon);
    b.dataset.view = item.id;
    b.setAttribute("aria-selected", item.id === viewId ? "true" : "false");
    b.addEventListener("click", () => go(item.id));
    nav.appendChild(b);
  }
}

function viewFromHash() {
  const hash = location.hash.replace("#", "");
  if (VIEWS.some((item) => item.id === hash)) viewId = hash;
}

let delay = 1000;
function connect() {
  const stream = new EventSource("api/stream");
  stream.addEventListener("snapshot", (event) => {
    delay = 1000;
    try {
      onView(JSON.parse(event.data));
    } catch {
      /* instantané illisible */
    }
  });
  stream.addEventListener("ping", () => {
    delay = 1000;
  });
  stream.onerror = () => {
    stream.close();
    setTimeout(connect, delay);
    delay = Math.min(30_000, delay * 2);
  };
}

viewFromHash();
window.addEventListener("hashchange", () => {
  viewFromHash();
  refresh();
});
$("sheet").addEventListener("click", (event) => {
  if (event.target === $("sheet") && Date.now() - sheet.openedAt > 450) closeSheet();
});
$("sheet").addEventListener("close", () => {
  sheet.open = false;
});
$("brand-mark").appendChild(icon("home"));
buildNav(null);
setInterval(timerTick, 500);
tick();
setInterval(tick, 1000);
setInterval(() => {
  if (optimistic.size) {
    reconcile();
    refresh();
  }
}, 1000);

fetch("api/state", { cache: "no-store" })
  .then((res) => (res.ok ? res.json() : null))
  .then((view) => {
    if (view) onView(view);
  })
  .catch(() => {})
  .finally(connect);
