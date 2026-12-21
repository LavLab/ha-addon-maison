import { thermostatLimits } from "./catalog.js";
import { parseQ10Select, resolveQ10SelectOption } from "./q10-mop.js";
import { resolveOvenCommand } from "./oven-control.js";

/**
 * Liste blanche des commandes. Le navigateur envoie { entity_id, service, data?, confirm? } ;
 * le domaine vient de l'entity_id, le service doit figurer ici, l'entité doit être affichée
 * (ni masquée, ni exclue) et les données sont reconstruites champ par champ après validation.
 * Tout le reste (homeassistant.restart, shell_command, automation, lock, …) est refusé.
 */
export const ALLOWED = Object.freeze({
  light: ["turn_on", "turn_off", "toggle"],
  switch: ["turn_on", "turn_off", "toggle"],
  input_boolean: ["turn_on", "turn_off", "toggle"],
  fan: ["turn_on", "turn_off", "toggle", "set_percentage", "set_preset_mode", "oscillate"],
  climate: ["set_temperature", "set_hvac_mode", "set_preset_mode"],
  media_player: [
    "turn_on",
    "turn_off",
    "volume_set",
    "volume_up",
    "volume_down",
    "volume_mute",
    "select_source",
    "media_play_pause",
    "media_play",
    "media_pause",
    "media_next_track",
    "media_previous_track",
  ],
  vacuum: ["start", "pause", "stop", "return_to_base", "locate", "set_fan_speed", "clean_area"],
  cover: ["open_cover", "close_cover", "stop_cover", "set_cover_position"],
  scene: ["turn_on"],
  script: ["turn_on"],
  button: ["press"],
  input_button: ["press"],
  select: ["select_option"],
  input_select: ["select_option"],
  number: ["set_value"],
  input_number: ["set_value"],
});

/** Domaines dont l'action se lance sans retour arrière : le client doit confirmer. */
export const SENSITIVE = new Set(["script", "button", "input_button"]);

const ENTITY_ID = /^([a-z_]{1,32})\.([a-z0-9_]{1,190})$/;

const MEDIA = { PAUSE: 1, VOLUME_SET: 4, VOLUME_MUTE: 8, PREVIOUS: 16, NEXT: 32, TURN_ON: 128, TURN_OFF: 256, VOLUME_STEP: 1024, SELECT_SOURCE: 2048, PLAY: 16384 };
const VACUUM = { PAUSE: 4, STOP: 8, RETURN_HOME: 16, FAN_SPEED: 32, LOCATE: 512, START: 8192, CLEAN_AREA: 16384 };
const COVER = { OPEN: 1, CLOSE: 2, SET_POSITION: 4, STOP: 8 };
const FAN = { SET_SPEED: 1, OSCILLATE: 2, PRESET_MODE: 8 };
const CLIMATE = { TARGET_TEMPERATURE: 1, PRESET_MODE: 16 };

const NEEDS = {
  media_player: {
    turn_on: MEDIA.TURN_ON,
    turn_off: MEDIA.TURN_OFF,
    volume_set: MEDIA.VOLUME_SET,
    volume_up: MEDIA.VOLUME_STEP | MEDIA.VOLUME_SET,
    volume_down: MEDIA.VOLUME_STEP | MEDIA.VOLUME_SET,
    volume_mute: MEDIA.VOLUME_MUTE,
    select_source: MEDIA.SELECT_SOURCE,
    media_play_pause: MEDIA.PAUSE | MEDIA.PLAY,
    media_play: MEDIA.PLAY,
    media_pause: MEDIA.PAUSE,
    media_next_track: MEDIA.NEXT,
    media_previous_track: MEDIA.PREVIOUS,
  },
  vacuum: { start: VACUUM.START, pause: VACUUM.PAUSE, stop: VACUUM.STOP, return_to_base: VACUUM.RETURN_HOME, locate: VACUUM.LOCATE, set_fan_speed: VACUUM.FAN_SPEED, clean_area: VACUUM.CLEAN_AREA },
  cover: { open_cover: COVER.OPEN, close_cover: COVER.CLOSE, stop_cover: COVER.STOP, set_cover_position: COVER.SET_POSITION },
  fan: { set_percentage: FAN.SET_SPEED, oscillate: FAN.OSCILLATE, set_preset_mode: FAN.PRESET_MODE },
  climate: { set_temperature: CLIMATE.TARGET_TEMPERATURE, set_preset_mode: CLIMATE.PRESET_MODE },
};

/** Vrai si l'entité annonce ce service (ou n'annonce rien : l'export d'exemple n'a pas d'attributs). */
export function supports(entity, domain, service) {
  const need = NEEDS[domain]?.[service];
  const features = entity?.attributes?.supported_features;
  if (!need || typeof features !== "number") return true;
  // Beaucoup de TV (Samsung, etc.) allument / éteignent sans annoncer le bit corresponding.
  if (domain === "media_player" && (service === "turn_on" || service === "turn_off")) return true;
  return (features & need) !== 0;
}

const deny = (error, status = 400) => ({ error, status });

/**
 * @param body   corps JSON reçu du navigateur
 * @param ctx    { get(entityId) → état réduit, allowed: Set des entity_id pilotables affichés,
 *                 areasOf(entityId) → zones HA associées aux segments du robot }
 */
export function resolveCommand(body, ctx) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return deny("Requête invalide.");
  const { entity_id: entityId, service } = body;
  const match = typeof entityId === "string" ? ENTITY_ID.exec(entityId) : null;
  if (!match) return deny("Appareil inconnu.", 403);
  const domain = match[1];
  if (body.domain != null && body.domain !== domain) return deny("Commande refusée.", 403);

  // Q10 : selects virtuels Maison → vacuum.send_command (WATER_LEVEL / CLEAN_COUNT / CLEAN_LINE).
  if (domain === "select" && service === "select_option" && parseQ10Select(entityId)) {
    const raw = body.data && typeof body.data === "object" && !Array.isArray(body.data) ? body.data : {};
    const option = typeof raw.option === "string" ? raw.option : "";
    return resolveQ10SelectOption(entityId, option, ctx) || deny("Commande refusée.", 403);
  }

  // Four Haier : binary_sensor.oven_status + start/stop → hon.turn_on_oven / hon.turn_off.
  if (typeof service === "string") {
    const raw = body.data && typeof body.data === "object" && !Array.isArray(body.data) ? body.data : {};
    const oven = resolveOvenCommand(entityId, service, raw, body, ctx);
    if (oven) return oven;
  }

  if (!Object.hasOwn(ALLOWED, domain) || typeof service !== "string" || !ALLOWED[domain].includes(service)) {
    return deny("Commande refusée.", 403);
  }
  if (!ctx?.allowed?.has(entityId)) return deny("Appareil inconnu.", 403);
  const entity = ctx.get(entityId);
  if (!entity) return deny("Appareil inconnu.", 403);
  if (entity.state === "unavailable") return deny("Appareil indisponible pour le moment.", 409);
  if (!supports(entity, domain, service)) return deny("Cet appareil ne propose pas cette commande.", 400);
  if (SENSITIVE.has(domain) && body.confirm !== true) return deny("Confirmation requise.", 428);
  const raw = body.data && typeof body.data === "object" && !Array.isArray(body.data) ? body.data : {};
  const extra = buildData(domain, service, raw, entity, ctx.areasOf?.(entityId) || []);
  if (extra.error) return extra;
  return { domain, service, entity_id: entityId, data: { entity_id: entityId, ...extra.data } };
}

function intIn(value, lo, hi) {
  const n = typeof value === "number" ? value : Number.NaN;
  return Number.isInteger(n) && n >= lo && n <= hi ? n : null;
}

function oneOf(value, list) {
  return typeof value === "string" && Array.isArray(list) && list.includes(value) ? value : null;
}

function buildData(domain, service, raw, entity, areas) {
  const attrs = entity.attributes || {};
  const ok = (data = {}) => ({ data });

  if (domain === "light" && service === "turn_on") {
    const data = {};
    const modes = Array.isArray(attrs.supported_color_modes) ? attrs.supported_color_modes : null;
    if (raw.brightness_pct != null) {
      const v = intIn(raw.brightness_pct, 1, 100);
      if (v == null) return deny("Luminosité refusée (1 à 100 %).");
      if (modes && modes.every((m) => m === "onoff")) return deny("Cette lumière ne varie pas.");
      data.brightness_pct = v;
    }
    if (raw.color_temp_kelvin != null) {
      const lo = Math.max(1500, Math.round(attrs.min_color_temp_kelvin || 2000));
      const hi = Math.min(10000, Math.round(attrs.max_color_temp_kelvin || 6500));
      const v = intIn(raw.color_temp_kelvin, lo, hi);
      if (v == null) return deny("Teinte de blanc refusée.");
      if (modes && !modes.includes("color_temp")) return deny("Cette lumière n'a pas de blanc réglable.");
      data.color_temp_kelvin = v;
    }
    if (raw.hs_color != null) {
      const hs = raw.hs_color;
      const valid = Array.isArray(hs) && hs.length === 2 && typeof hs[0] === "number" && typeof hs[1] === "number" && hs[0] >= 0 && hs[0] <= 360 && hs[1] >= 0 && hs[1] <= 100;
      if (!valid) return deny("Couleur refusée.");
      if (modes && !modes.some((m) => ["hs", "xy", "rgb", "rgbw", "rgbww"].includes(m))) return deny("Cette lumière n'a pas de couleur.");
      if (data.color_temp_kelvin) return deny("Couleur refusée.");
      data.hs_color = [Math.round(hs[0]), Math.round(hs[1])];
    }
    return ok(data);
  }
  if (domain === "climate") {
    if (service === "set_temperature") {
      const limits = thermostatLimits(attrs.min_temp, attrs.max_temp, attrs.target_temp_step);
      const temperature = parseTemp(raw.temperature, limits);
      if (temperature == null) {
        return deny(`Consigne refusée. Entre ${formatNum(limits.min)} et ${formatNum(limits.max)} °C, par pas de ${formatNum(limits.step)}.`);
      }
      return ok({ temperature });
    }
    if (service === "set_hvac_mode") {
      const mode = oneOf(raw.hvac_mode, attrs.hvac_modes);
      return mode ? ok({ hvac_mode: mode }) : deny("Mode refusé.");
    }
    const preset = oneOf(raw.preset_mode, attrs.preset_modes);
    return preset ? ok({ preset_mode: preset }) : deny("Mode refusé.");
  }
  if (domain === "media_player") {
    if (service === "volume_set") {
      const v = typeof raw.volume_level === "number" && raw.volume_level >= 0 && raw.volume_level <= 1 ? Math.round(raw.volume_level * 100) / 100 : null;
      return v == null ? deny("Volume refusé.") : ok({ volume_level: v });
    }
    if (service === "volume_mute") {
      return typeof raw.is_volume_muted === "boolean" ? ok({ is_volume_muted: raw.is_volume_muted }) : deny("Commande refusée.");
    }
    if (service === "select_source") {
      const source = oneOf(raw.source, attrs.source_list);
      return source ? ok({ source }) : deny("Source inconnue.");
    }
    return ok();
  }
  if (domain === "vacuum" && service === "clean_area") {
    const list = Array.isArray(raw.cleaning_area_id) ? raw.cleaning_area_id : [];
    const unique = [...new Set(list)];
    if (!unique.length || unique.length > 20 || unique.length !== list.length) return deny("Choisissez une ou plusieurs pièces.");
    if (!unique.every((area) => typeof area === "string" && areas.includes(area))) return deny("Pièce inconnue pour ce robot.");
    return ok({ cleaning_area_id: unique });
  }
  if (domain === "vacuum" && service === "set_fan_speed") {
    const speed = oneOf(raw.fan_speed, attrs.fan_speed_list);
    return speed ? ok({ fan_speed: speed }) : deny("Puissance inconnue.");
  }
  if (domain === "cover" && service === "set_cover_position") {
    const v = intIn(raw.position, 0, 100);
    return v == null ? deny("Position refusée (0 à 100 %).") : ok({ position: v });
  }
  if (domain === "fan") {
    if (service === "set_percentage") {
      const v = intIn(raw.percentage, 0, 100);
      return v == null ? deny("Vitesse refusée (0 à 100 %).") : ok({ percentage: v });
    }
    if (service === "set_preset_mode") {
      const preset = oneOf(raw.preset_mode, attrs.preset_modes);
      return preset ? ok({ preset_mode: preset }) : deny("Mode refusé.");
    }
    if (service === "oscillate") {
      return typeof raw.oscillating === "boolean" ? ok({ oscillating: raw.oscillating }) : deny("Commande refusée.");
    }
    return ok();
  }
  if (service === "select_option") {
    const option = typeof raw.option === "string" ? raw.option.trim() : "";
    if (!option || option.length > 80) return deny("Choix inconnu.");
    const list = Array.isArray(attrs.options) ? attrs.options : [];
    // Si la liste d'options a disparu d'un event HA incomplet, on laisse passer la valeur.
    if (list.length && !list.includes(option)) return deny("Choix inconnu.");
    return ok({ option });
  }
  if (service === "set_value") {
    const limits = numberLimits(attrs);
    if (!limits) return deny("Réglage indisponible.");
    const value = parseStep(raw.value, limits);
    return value == null ? deny(`Valeur refusée. Entre ${formatNum(limits.min)} et ${formatNum(limits.max)}.`) : ok({ value });
  }
  return ok();
}

export function numberLimits(attrs) {
  const min = Number(attrs?.min);
  const max = Number(attrs?.max);
  const step = Number(attrs?.step) > 0 ? Number(attrs.step) : 1;
  if (attrs?.min == null || attrs?.max == null || !Number.isFinite(min) || !Number.isFinite(max) || max < min) return null;
  return { min, max, step };
}

export function parseStep(value, limits) {
  const n = typeof value === "number" ? value : Number(String(value ?? "").replace(",", ".").trim());
  if (!Number.isFinite(n) || n < limits.min - 1e-9 || n > limits.max + 1e-9) return null;
  const steps = (n - limits.min) / limits.step;
  if (Math.abs(steps - Math.round(steps)) > 1e-6) return null;
  return Math.round(n * 1e6) / 1e6;
}

export function parseTemp(value, limits) {
  const n = typeof value === "number" ? value : Number(String(value ?? "").replace(",", ".").trim());
  if (!Number.isFinite(n)) return null;
  const q = Math.round(limits.step * 1000);
  const v = Math.round(n * 1000);
  if (q <= 0 || Math.abs(n * 1000 - v) > 0.01) return null;
  if (v % q !== 0) return null;
  const snapped = v / 1000;
  if (snapped < limits.min || snapped > limits.max) return null;
  return snapped;
}

function formatNum(n) {
  return String(n).replace(".", ",");
}
