import { CLIMATE_ID } from "./catalog.js";
import { normalizeRegistry } from "./registry.js";
import { haTarget } from "./target.js";

export { haOrigin } from "./origin.js";

const ENTITY_ID = /^[a-z0-9_]{1,64}\.[a-z0-9_]{1,190}$/;

// Domaines jamais affichés, ignorés dès la réception (ils changent souvent ou ne servent à rien ici).
const DROPPED = new Set(["update", "event", "tts", "stt", "conversation", "persistent_notification", "zone", "camera", "wake_word", "assist_satellite", "ai_task", "todo", "tag"]);

const ATTRS = new Set([
  "current_temperature",
  "temperature",
  "hvac_action",
  "min_temp",
  "max_temp",
  "target_temp_step",
  "preset_mode",
  "media_title",
  "media_artist",
  "source",
  "app_name",
  "friendly_name",
  "unit_of_measurement",
  "device_class",
  "supported_features",
  "brightness",
  "color_mode",
  "color_temp_kelvin",
  "min_color_temp_kelvin",
  "max_color_temp_kelvin",
  "volume_level",
  "is_volume_muted",
  "fan_speed",
  "battery_level",
  "status",
  "current_position",
  "percentage",
  "percentage_step",
  "oscillating",
  "min",
  "max",
  "step",
  "mode",
]);

const LIST_ATTRS = new Set(["supported_color_modes", "source_list", "fan_speed_list", "preset_modes", "hvac_modes", "options"]);

export function slimState(entity) {
  if (!entity || typeof entity.entity_id !== "string" || !ENTITY_ID.test(entity.entity_id)) return null;
  const domain = entity.entity_id.split(".")[0];
  if (DROPPED.has(domain)) return null;
  // Les attributs d'une image portent un jeton d'accès : seul l'horodatage est gardé.
  if (domain === "image") {
    const name = typeof entity.attributes?.friendly_name === "string" ? { friendly_name: entity.attributes.friendly_name.slice(0, 160) } : {};
    return { entity_id: entity.entity_id, state: typeof entity.state === "string" && entity.state ? entity.state.slice(0, 80) : "unknown", attributes: name };
  }
  const attributes = {};
  const source = entity.attributes && typeof entity.attributes === "object" ? entity.attributes : {};
  for (const key of ATTRS) {
    const value = source[key];
    if (typeof value === "number" && Number.isFinite(value)) attributes[key] = value;
    else if (typeof value === "boolean") attributes[key] = value;
    else if (typeof value === "string") attributes[key] = value.slice(0, 160);
  }
  for (const key of LIST_ATTRS) {
    const value = source[key];
    if (!Array.isArray(value)) continue;
    attributes[key] = value.filter((v) => typeof v === "string" && v.length <= 80).slice(0, 40);
  }
  if (Array.isArray(source.hs_color) && source.hs_color.length === 2 && source.hs_color.every((v) => typeof v === "number" && Number.isFinite(v))) {
    attributes.hs_color = source.hs_color.map((v) => Math.round(v * 10) / 10);
  }
  return {
    entity_id: entity.entity_id,
    state: typeof entity.state === "string" && entity.state ? entity.state.slice(0, 80) : "unknown",
    attributes,
  };
}

/** Les events state_changed omettent parfois options / listes : on conserve la dernière version connue. */
export function mergeSlimState(prev, next) {
  if (!next) return next;
  if (!prev?.attributes) return next;
  const attrs = { ...next.attributes };
  for (const key of LIST_ATTRS) {
    if ((!Array.isArray(attrs[key]) || attrs[key].length === 0) && Array.isArray(prev.attributes[key]) && prev.attributes[key].length) {
      attrs[key] = prev.attributes[key];
    }
  }
  for (const key of ["min", "max", "step", "min_temp", "max_temp", "target_temp_step", "min_color_temp_kelvin", "max_color_temp_kelvin"]) {
    if (attrs[key] == null && prev.attributes[key] != null) attrs[key] = prev.attributes[key];
  }
  return { ...next, attributes: attrs };
}

export function slimConfig(raw) {
  if (!raw || typeof raw !== "object") return null;
  return {
    location_name: typeof raw.location_name === "string" ? raw.location_name.slice(0, 80) : "Maison",
    time_zone: typeof raw.time_zone === "string" ? raw.time_zone.slice(0, 64) : "Europe/Paris",
    version: typeof raw.version === "string" ? raw.version.slice(0, 40) : null,
  };
}

export function tempsFromHistory(payload) {
  const rows = Array.isArray(payload) && Array.isArray(payload[0]) ? payload[0] : [];
  const points = [];
  for (const row of rows) {
    if (!row || typeof row !== "object") continue;
    const raw = row.attributes?.current_temperature;
    const v = typeof raw === "number" ? raw : Number(raw);
    if (!Number.isFinite(v) || v < -30 || v > 80) continue;
    const t = row.last_changed || row.last_updated;
    if (typeof t !== "string" || !Number.isFinite(Date.parse(t))) continue;
    points.push({ t: new Date(t).toISOString(), v: Math.round(v * 10) / 10 });
  }
  return decimate(points, 48);
}

export function decimate(points, max) {
  if (!Array.isArray(points) || points.length <= max) return points || [];
  const out = [];
  const step = (points.length - 1) / (max - 1);
  for (let i = 0; i < max; i += 1) out.push(points[Math.round(i * step)]);
  return out;
}

async function haFetch(pathname, { method = "GET", body } = {}) {
  const target = haTarget();
  if (!target.token) {
    const err = new Error("no-token");
    err.code = "no-token";
    throw err;
  }
  const response = await fetch(target.rest + pathname, {
    method,
    redirect: "manual",
    signal: AbortSignal.timeout(12_000),
    headers: {
      Authorization: `Bearer ${target.token}`,
      Accept: "application/json",
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (response.status >= 300 && response.status < 400) {
    const err = new Error("redirect");
    err.code = "redirect";
    throw err;
  }
  if (!response.ok) {
    const err = new Error("ha");
    err.code = "ha";
    err.status = response.status;
    throw err;
  }
  if (method === "POST") {
    await response.arrayBuffer();
    return null;
  }
  return response.json();
}

function delayOf(attempt) {
  const base = Math.min(30_000, 1000 * 2 ** attempt);
  return base + Math.floor(Math.random() * 400);
}

/** Zones HA associées à au moins un segment du robot (Paramètres de l'entité → associer les segments aux zones). */
export function mappedAreas(entry) {
  const mapping = entry?.options?.vacuum?.area_mapping;
  if (!mapping || typeof mapping !== "object" || Array.isArray(mapping)) return [];
  return Object.entries(mapping)
    .filter(([area, segments]) => typeof area === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(area) && Array.isArray(segments) && segments.length > 0)
    .map(([area]) => area)
    .slice(0, 40);
}

const IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);
const MAX_IMAGE = 6 * 1024 * 1024;

/** Image d'une entité image.* via le proxy de Home Assistant, sans jamais exposer son jeton. */
export async function fetchImage(entityId) {
  if (typeof entityId !== "string" || !ENTITY_ID.test(entityId) || !entityId.startsWith("image.")) throw Object.assign(new Error("bad-id"), { code: "bad-id" });
  const target = haTarget();
  if (!target.token) throw Object.assign(new Error("no-token"), { code: "no-token" });
  const response = await fetch(`${target.rest}/image_proxy/${entityId}`, {
    redirect: "manual",
    signal: AbortSignal.timeout(12_000),
    headers: { Authorization: `Bearer ${target.token}` },
  });
  const type = (response.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  if (!response.ok || !IMAGE_TYPES.has(type)) throw Object.assign(new Error("ha"), { code: "ha", status: response.status });
  const body = Buffer.from(await response.arrayBuffer());
  if (body.length > MAX_IMAGE) throw Object.assign(new Error("large"), { code: "large" });
  return { type, body };
}

export class HaClient {
  constructor({ onStates, onSeries, onStatus, onRegistry, onVacuumAreas }) {
    this.onStates = onStates;
    this.onRegistry = onRegistry || (() => {});
    this.onVacuumAreas = onVacuumAreas || (() => {});
    this.vacuumPending = new Map();
    this.vacuumAreas = new Map();
    this.registryParts = {};
    this.registryPending = new Map();
    this.registryTimer = null;
    this.onSeries = onSeries;
    this.onStatus = onStatus;
    this.states = new Map();
    this.config = null;
    this.stopped = false;
    this.fatal = false;
    this.authFailed = false;
    this.ws = null;
    this.attempt = 0;
    this.reconnectTimer = null;
    this.pingTimer = null;
    this.pollTimer = null;
    this.historyTimer = null;
    this.vacuumAreasTimer = null;
    this.msgId = 1;
    this.readyPromise = new Promise((resolve) => {
      this.markReady = resolve;
    });
    this.gotStates = false;
  }

  start() {
    this.stopped = false;
    this.refresh()
      .then(() => {
        this.onStatus("live", null);
        this.connect();
        this.history().catch(() => {});
      })
      .catch((err) => {
        this.fail(err);
        if (!this.fatal) this.connect();
      });
    // Poll même avec le websocket : les changements faits dans l'app Roborock
    // (ou ailleurs) ne remontent pas toujours via state_changed sous Supervisor.
    this.pollTimer = setInterval(() => {
      if (this.stopped || this.fatal) return;
      this.refresh().catch((err) => this.fail(err));
    }, 5_000);
    this.historyTimer = setInterval(() => {
      if (this.stopped || this.fatal) return;
      this.history().catch(() => {});
    }, 10 * 60 * 1000);
    // Zones associées au robot (area_mapping) : souvent changées dans HA sans event.
    this.vacuumAreasTimer = setInterval(() => {
      if (this.stopped || this.fatal || !this.ws) return;
      this.requestVacuumAreas(this.ws);
    }, 20_000);
  }

  stop() {
    this.stopped = true;
    clearTimeout(this.reconnectTimer);
    clearInterval(this.pingTimer);
    clearInterval(this.pollTimer);
    clearInterval(this.historyTimer);
    clearInterval(this.vacuumAreasTimer);
    clearInterval(this.registryTimer);
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  async ready(timeoutMs = 8000) {
    if (this.gotStates || this.fatal) return;
    await Promise.race([
      this.readyPromise,
      new Promise((resolve) => setTimeout(resolve, timeoutMs)),
    ]);
  }

  async refresh() {
    const [rawStates, rawConfig] = await Promise.all([
      haFetch("/states"),
      haFetch("/config").catch(() => null),
    ]);
    if (Array.isArray(rawStates)) {
      const next = new Map();
      for (const entity of rawStates) {
        const slim = slimState(entity);
        if (!slim) continue;
        next.set(slim.entity_id, mergeSlimState(this.states.get(slim.entity_id), slim));
      }
      this.states = next;
      this.gotStates = true;
      this.markReady();
      this.onStates(this.states, this.config);
    }
    const config = slimConfig(rawConfig);
    if (config) {
      this.config = config;
      if (this.gotStates) this.onStates(this.states, this.config);
    }
  }

  async history() {
    const end = new Date();
    const start = new Date(end.getTime() - 24 * 60 * 60 * 1000);
    const path =
      `/history/period/${start.toISOString()}` +
      `?filter_entity_id=${encodeURIComponent(CLIMATE_ID)}` +
      `&end_time=${encodeURIComponent(end.toISOString())}`;
    const payload = await haFetch(path);
    this.onSeries(tempsFromHistory(payload));
  }

  async callService(domain, service, data) {
    const safeDomain = encodeURIComponent(domain);
    const safeService = encodeURIComponent(service);
    await haFetch(`/services/${safeDomain}/${safeService}`, { method: "POST", body: data });
  }

  connect() {
    if (this.stopped || this.fatal) return;
    clearTimeout(this.reconnectTimer);
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) return;
    let target;
    try {
      target = haTarget();
    } catch (err) {
      this.fail(err);
      return;
    }
    const token = target.token;
    if (!token) return;
    const ws = new WebSocket(target.ws);
    this.ws = ws;
    const opened = Date.now();
    ws.addEventListener("open", () => {
      this.onStatus(this.gotStates ? "live" : "connecting", null);
    });
    ws.addEventListener("message", (event) => {
      let msg;
      try {
        msg = JSON.parse(event.data);
      } catch {
        return;
      }
      if (msg.type === "auth_required") {
        ws.send(JSON.stringify({ type: "auth", access_token: token }));
        return;
      }
      if (msg.type === "auth_invalid") {
        this.authFailed = true;
        this.fatal = true;
        this.onStatus("auth", "Le jeton Home Assistant est refusé.");
        ws.close();
        return;
      }
      if (msg.type === "auth_ok") {
        this.attempt = 0;
        ws.send(JSON.stringify({ id: this.msgId++, type: "subscribe_events", event_type: "state_changed" }));
        clearInterval(this.pingTimer);
        this.pingTimer = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ id: this.msgId++, type: "ping" }));
          }
        }, 30_000);
        this.onStatus("live", null);
        this.requestRegistry(ws);
        clearInterval(this.registryTimer);
        this.registryTimer = setInterval(() => this.requestRegistry(ws), 10 * 60 * 1000);
        return;
      }
      if (msg.type === "result" && this.registryPending.has(msg.id)) {
        const part = this.registryPending.get(msg.id);
        this.registryPending.delete(msg.id);
        if (msg.success) this.registryParts[part] = msg.result;
        else this.registryParts[part] = null;
        if (["areas", "devices", "entities"].every((key) => key in this.registryParts)) {
          this.onRegistry(normalizeRegistry(this.registryParts));
          this.registryParts = {};
        }
        return;
      }
      if (msg.type === "result" && this.vacuumPending.has(msg.id)) {
        const entityId = this.vacuumPending.get(msg.id);
        this.vacuumPending.delete(msg.id);
        this.vacuumAreas.set(entityId, msg.success ? mappedAreas(msg.result) : null);
        if (!this.vacuumPending.size) this.onVacuumAreas(new Map(this.vacuumAreas));
        return;
      }
      if (msg.type === "ping") {
        ws.send(JSON.stringify({ type: "pong", id: msg.id }));
        return;
      }
      if (msg.type === "event" && msg.event?.event_type === "state_changed") {
        const next = msg.event.data?.new_state;
        if (next == null && typeof msg.event.data?.entity_id === "string") {
          this.states.delete(msg.event.data.entity_id);
          this.onStates(this.states, this.config);
          return;
        }
        const slim = slimState(next);
        if (!slim) return;
        this.states.set(slim.entity_id, mergeSlimState(this.states.get(slim.entity_id), slim));
        this.gotStates = true;
        this.onStates(this.states, this.config);
      }
    });
    ws.addEventListener("close", () => {
      clearInterval(this.pingTimer);
      if (this.ws !== ws) return;
      this.ws = null;
      if (this.stopped || this.fatal) return;
      const wait = delayOf(this.attempt);
      if (Date.now() - opened < 5000) this.attempt += 1;
      this.onStatus(this.gotStates ? "reconnecting" : "down", this.gotStates ? null : "Home Assistant est injoignable.");
      this.reconnectTimer = setTimeout(() => this.connect(), wait);
    });
    ws.addEventListener("error", () => {
      try {
        ws.close();
      } catch {
        /* la fermeture déclenche le backoff */
      }
    });
  }

  // Zones et appareils : réservés aux comptes administrateurs, l'interface se replie sur des groupes logiques en cas de refus.
  requestRegistry(ws) {
    if (ws.readyState !== WebSocket.OPEN) return;
    this.registryParts = {};
    this.registryPending.clear();
    for (const [part, type] of [
      ["areas", "config/area_registry/list"],
      ["devices", "config/device_registry/list"],
      // list (pas list_for_display) : inclut les entités « config » (intensité serpillière Roborock, etc.)
      ["entities", "config/entity_registry/list"],
    ]) {
      const id = this.msgId++;
      this.registryPending.set(id, part);
      ws.send(JSON.stringify({ id, type }));
    }
    this.requestVacuumAreas(ws);
  }

  /** Relit options.vacuum.area_mapping (association segments → zones HA). */
  requestVacuumAreas(ws) {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    this.vacuumPending.clear();
    for (const entityId of this.states.keys()) {
      if (!entityId.startsWith("vacuum.")) continue;
      const id = this.msgId++;
      this.vacuumPending.set(id, entityId);
      ws.send(JSON.stringify({ id, type: "config/entity_registry/get", entity_id: entityId }));
    }
  }

  fail(err) {
    const code = err?.code;
    if (code === "bad-url") {
      this.fatal = true;
      this.onStatus("down", "HA_URL doit être une adresse https, sans chemin ni mot de passe.");
      console.error("[maison] HA_URL refusée");
      return;
    }
    if (err?.status === 401 || code === "auth") {
      this.authFailed = true;
      this.fatal = true;
      this.onStatus("auth", "Le jeton Home Assistant est refusé.");
      console.error("[maison] HA 401");
      return;
    }
    if (code === "redirect") {
      this.fatal = true;
      this.onStatus("down", "Home Assistant a renvoyé une redirection, connexion interrompue.");
      console.error("[maison] HA redirection");
      return;
    }
    console.error(`[maison] HA ${err?.status || code || "réseau"}`);
    this.onStatus(
      this.gotStates ? "reconnecting" : "down",
      this.gotStates ? null : "Home Assistant est injoignable.",
    );
  }
}
