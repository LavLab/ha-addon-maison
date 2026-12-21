/**
 * Commande du four Haier via l'intégration hOn déjà installée :
 * hon.turn_on_oven / hon.turn_off (pas d'entités climate/switch sur ce modèle).
 */

import { OVEN_POWER_ID, OVEN_REMOTE_ID } from "./catalog.js";

/** Programmes exposés par le service hon.turn_on_oven sur le H6 ID2P5B5EYTB. */
export const OVEN_START_PROGRAMS = Object.freeze([
  { value: "5", label: "Conventionnel", keys: ["conventional", "bake"] },
  { value: "10", label: "Taylor Bake", keys: ["tailor_bake"] },
  { value: "6", label: "Chaleur tournante", keys: ["fan", "hot_air", "turbo", "convection"] },
  { value: "4", label: "Sole + ventilateur", keys: ["bottom_fan", "bottom + fan"] },
  { value: "3", label: "Sole", keys: ["bottom"] },
  { value: "23", label: "Multi-niveaux", keys: ["multi", "multi-level", "multi_level"] },
  { value: "54", label: "Soft+", keys: ["soft", "soft+"] },
]);

const PROGRAM_VALUES = new Set(OVEN_START_PROGRAMS.map((p) => p.value));

const deny = (error, status = 400) => ({ error, status });

function flagOn(entity) {
  const s = entity?.state;
  return s === "on" || s === "true" || s === "1";
}

/** Code programme hOn à partir du nom renvoyé par sensor.oven_program_name. */
export function ovenProgramCode(raw) {
  const key = String(raw || "")
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .trim();
  if (!key) return "10";
  for (const p of OVEN_START_PROGRAMS) {
    if (p.keys.some((k) => k.replace(/[_-]+/g, " ") === key || key.includes(k.replace(/[_-]+/g, " ")))) {
      return p.value;
    }
  }
  return "10";
}

/**
 * Intercepte start/stop sur binary_sensor.oven_status → services hon.*.
 * @returns {null|object} null si ce n'est pas une commande four
 */
export function resolveOvenCommand(entityId, service, raw, body, ctx) {
  if (entityId !== OVEN_POWER_ID) return null;
  if (service !== "start" && service !== "stop") return null;
  if (!ctx?.allowed?.has(entityId)) return deny("Appareil inconnu.", 403);
  const entity = ctx.get?.(entityId);
  if (!entity) return deny("Appareil inconnu.", 403);
  if (entity.state === "unavailable") return deny("Four indisponible pour le moment.", 409);

  const device = typeof ctx.ovenDeviceId === "string" && /^[a-f0-9]{32}$/i.test(ctx.ovenDeviceId) ? ctx.ovenDeviceId : null;
  if (!device && ctx.ovenDeviceId !== "demo-oven") {
    return deny("Four : appareil hOn introuvable (registre HA).", 503);
  }
  const deviceId = device || "demo-oven";

  if (body?.confirm !== true) return deny("Confirmation requise.", 428);

  if (service === "stop") {
    return { domain: "hon", service: "turn_off", entity_id: entityId, data: { device: deviceId } };
  }

  if (!flagOn(ctx.get?.(OVEN_REMOTE_ID)) && ctx.ovenDeviceId !== "demo-oven") {
    return deny("Activez la commande à distance sur le four (menu Wi‑Fi → hOn).", 409);
  }

  const data = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const temperature = Number(data.temperature);
  if (!Number.isFinite(temperature) || temperature < 50 || temperature > 240) {
    return deny("Température invalide (50 à 240 °C).");
  }
  const program = typeof data.program === "string" ? data.program : "";
  if (!PROGRAM_VALUES.has(program)) return deny("Programme inconnu.");

  const payload = {
    device: deviceId,
    temperature: Math.round(temperature),
    program,
  };
  if (data.preheat === true) payload.preheat = true;
  if (data.preheat === false) payload.preheat = false;
  if (data.duration != null && data.duration !== "") {
    const duration = Number(data.duration);
    if (!Number.isFinite(duration) || duration < 0 || duration > 600) {
      return deny("Durée invalide (0 à 600 min).");
    }
    payload.duration = Math.round(duration);
  }

  return { domain: "hon", service: "turn_on_oven", entity_id: entityId, data: payload };
}
