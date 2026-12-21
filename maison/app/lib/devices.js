import { CLIMATE_ID, LUNE_ID, OVEN_POWER_ID, PHASE_ID, SCRIPT_ID, SOLEIL_ID, WORKDAY_ID, thermostatLimits } from "./catalog.js";
import { ALLOWED, SENSITIVE, numberLimits, supports } from "./commands.js";
import {
  frenchName,
  isCleanCyclesSetting,
  isMopRouteSetting,
  isWaterFlowSetting,
  labels,
  titleCase,
  vacuumPersonalLabel,
} from "./labels.js";
import { cleanText, numState, roundTo } from "./text.js";
import { buildQ10MopBridge } from "./q10-mop.js";
import {
  attachVacuumAccessories,
  classifyVacuumPersonalOptions,
  disabledVacuumPersonal,
  isVacuumPersonalEntity,
  isVacuumPersonalSetting,
  vacuumPersonalRank,
} from "./vacuum-accessories.js";

const CONTROL = new Set(Object.keys(ALLOWED));
const READ = new Set(["sensor", "binary_sensor"]);
const PERSONAL = new Set(["device_tracker", "notify", "person"]);
const PICTURES = new Set(["image"]);
const OWNERS = ["climate", "vacuum", "media_player", "light", "cover", "fan"];
const PRIMARY_ORDER = [...OWNERS, "switch", "input_boolean", "scene", "script", "button", "input_button", "select", "input_select", "number", "input_number"];

/** Entités techniques masquées même sans registre (sauvegardes, soleil, diagnostics d'intégration). */
const TECHNICAL = [
  /^sensor\.backup_/,
  /^sensor\.sun_/,
  /^button\.[a-z0-9_]*_get_[a-z0-9_]*_details$/,
  /_program_code$/,
  /_setpoint_change_source/,
  /_source_de_changement_de_consigne$/,
  /_demande_de_chauffage_pi$/,
  /_schedule$/,
  /_error$/,
  /^sensor\.[a-z0-9_]*_mode$/,
];

/** Rattachements propres à la maison : tout le planning du chauffage vit avec le thermostat. */
const ATTACH = { [SCRIPT_ID]: CLIMATE_ID, [SOLEIL_ID]: CLIMATE_ID, [LUNE_ID]: CLIMATE_ID, [PHASE_ID]: CLIMATE_ID, [WORKDAY_ID]: CLIMATE_ID };

/** Groupes logiques quand Home Assistant ne fournit pas de zones. */
const LOGICAL = [
  ["salon", "Salon", /salon|living/],
  ["chambre", "Chambre", /chambre|bedroom/],
  ["cuisine", "Cuisine", /cuisine|kitchen|oven|\bfour\b/],
  ["escalier", "Escalier", /escalier|stairs/],
  ["entree", "Entrée", /entr[ée]e|hall/],
  ["sdb", "Salle de bain", /salle de bain|sdb|bathroom/],
  ["bureau", "Bureau", /bureau|office/],
  ["exterieur", "Extérieur", /jardin|ext[ée]rieur|terrasse|portail|garage/],
];
const BY_DOMAIN = {
  climate: ["chauffage", "Chauffage"],
  vacuum: ["menage", "Ménage"],
  light: ["lumieres", "Lumières"],
  switch: ["prises", "Prises et interrupteurs"],
  input_boolean: ["prises", "Prises et interrupteurs"],
  media_player: ["multimedia", "Multimédia"],
  cover: ["volets", "Volets"],
  fan: ["ventilation", "Ventilation"],
  scene: ["scenarios", "Scénarios"],
  script: ["scenarios", "Scénarios"],
};
/** Catégories d'équipement de l'écran d'accueil, dans l'ordre d'affichage. */
export const CATEGORIES = [
  ["chauffage", "Chauffage"],
  ["menage", "Ménage"],
  ["lumieres", "Lumières"],
  ["multimedia", "TV et multimédia"],
  ["cuisine", "Cuisine"],
  ["volets", "Volets"],
  ["ventilation", "Ventilation"],
  ["prises", "Prises et interrupteurs"],
  ["scenarios", "Scénarios"],
  ["autres", "Autres commandes"],
  ["capteurs", "Capteurs"],
];
const CATEGORY_OF = {
  climate: "chauffage",
  vacuum: "menage",
  light: "lumieres",
  media_player: "multimedia",
  cover: "volets",
  fan: "ventilation",
  switch: "prises",
  input_boolean: "prises",
  scene: "scenarios",
  script: "scenarios",
};

/** Usure des consommables du robot : affichée à part, dans l'entretien. */
const MAINTENANCE = /_temps_d_utilisation_|_time_left$|_lifespan|_work_time$|_duree_de_vie_/;
/** Réglages avancés robot (voyant, NPD…) — hors popup de personnalisation. */
const VACUUM_ADVANCED =
  /ne_pas_deranger|do_not_disturb|\bdnd\b|status_light|voyant|\bled\b|child_lock|verrouill|locate|bouton|button|wash_mop|laver_la_serpill|dust_collection|collecte_de_poussiere|empty_dock|station/;
/** Modes aspirateur / serpillière (pas l’intensité d’eau, qui a souvent l’option « custom »). */
const CLEAN_MODE = /cleaning_mode|mode_de_nettoyage|work_mode/;
const CLEAN_OPTIONS = new Set(["vacuum", "mop", "vac_and_mop", "vacuum_and_mop", "mop_after_vacuum"]);
/** Select / number de personnalisation du nettoyage (intensité serpillière, route, débit…). */
const PERSONAL_DOMAINS = new Set(["select", "input_select", "number", "input_number"]);

const LOGICAL_ORDER = ["chauffage", "salon", "cuisine", "chambre", "escalier", "entree", "sdb", "bureau", "menage", "lumieres", "prises", "multimedia", "volets", "ventilation", "exterieur", "scenarios", "autres"];

const domainOf = (id) => id.slice(0, id.indexOf("."));
const objectOf = (id) => id.slice(id.indexOf(".") + 1);
const nameOf = (entity) => cleanText(entity?.attributes?.friendly_name, 80) || titleCase(objectOf(entity.entity_id));

function pretty(name) {
  let words = String(name).split(/\s+/).filter(Boolean);
  if (words.length === 2 && words[0].toLowerCase() === words[1].toLowerCase()) words = [words[1]];
  words = words.map((w) => (w.length > 3 && w === w.toUpperCase() && /[A-ZÀ-Ý]/.test(w) ? w[0] + w.slice(1).toLowerCase() : w));
  return words.join(" ");
}

function commonLead(names) {
  if (!names.length) return "";
  const split = names.map((n) => n.split(/\s+/));
  const lead = [];
  for (let i = 0; i < split[0].length; i += 1) {
    const word = split[0][i];
    if (split.every((s) => s[i] && s[i].toLowerCase() === word.toLowerCase())) lead.push(word);
    else break;
  }
  return lead.join(" ");
}

function stripLead(name, leads) {
  for (const lead of leads) {
    if (!lead) continue;
    if (name.toLowerCase().startsWith(`${lead.toLowerCase()} `)) {
      const rest = name.slice(lead.length).trim();
      if (rest) return rest.charAt(0).toUpperCase() + rest.slice(1);
    }
  }
  return name;
}

function isOn(domain, state) {
  if (domain === "media_player") return !["off", "standby", "unavailable", "unknown"].includes(state);
  if (domain === "vacuum") return state === "cleaning";
  if (domain === "cover") return state === "open" || state === "opening";
  if (domain === "climate") return state !== "off" && state !== "unavailable";
  return state === "on";
}

const optionList = (values) => (Array.isArray(values) ? values.map((value) => ({ value, label: labels.option(value) })) : []);

export function controlOf(entity, name, setting = false) {
  const id = entity.entity_id;
  const domain = domainOf(id);
  const a = entity.attributes || {};
  const state = entity.state;
  const can = (service) => supports(entity, domain, service);
  const c = {
    entity_id: id,
    domain,
    name,
    state,
    label: ["scene", "button", "input_button"].includes(domain) ? null : labels.domain(domain, state, setting),
    available: state !== "unavailable",
    on: isOn(domain, state),
    confirm: SENSITIVE.has(domain),
  };
  if (domain === "light") {
    const modes = Array.isArray(a.supported_color_modes) ? a.supported_color_modes : [];
    c.dimmable = modes.some((m) => m !== "onoff");
    c.brightness = typeof a.brightness === "number" ? Math.max(1, Math.round((a.brightness / 255) * 100)) : null;
    c.colorTemp = modes.includes("color_temp");
    c.kelvin = typeof a.color_temp_kelvin === "number" ? Math.round(a.color_temp_kelvin) : null;
    c.minKelvin = Math.max(1500, Math.round(a.min_color_temp_kelvin || 2000));
    c.maxKelvin = Math.min(10000, Math.round(a.max_color_temp_kelvin || 6500));
    c.color = modes.some((m) => ["hs", "xy", "rgb", "rgbw", "rgbww"].includes(m));
    c.hs = Array.isArray(a.hs_color) ? a.hs_color : null;
  } else if (domain === "media_player") {
    c.volume = typeof a.volume_level === "number" ? Math.round(a.volume_level * 100) : null;
    c.muted = a.is_volume_muted === true;
    c.source = cleanText(a.source || a.app_name, 80);
    c.sources = Array.isArray(a.source_list) ? a.source_list : [];
    c.title = cleanText(a.media_title, 120);
    c.artist = cleanText(a.media_artist, 120);
    c.can = {
      // Toujours proposer allumer / éteindre : les TV omettent souvent ces bits.
      on: true,
      off: true,
      volume: can("volume_set") && c.volume != null,
      step: can("volume_up"),
      mute: can("volume_mute"),
      source: can("select_source") && c.sources.length > 0,
      play: can("media_play_pause"),
      next: can("media_next_track"),
      previous: can("media_previous_track"),
    };
  } else if (domain === "vacuum") {
    c.fanSpeed = cleanText(a.fan_speed, 40);
    c.fanSpeeds = Array.isArray(a.fan_speed_list) ? optionList(a.fan_speed_list) : [];
    c.battery = typeof a.battery_level === "number" ? Math.round(a.battery_level) : null;
    c.can = { start: can("start"), pause: can("pause"), stop: can("stop"), home: can("return_to_base"), locate: can("locate"), fan: can("set_fan_speed") && c.fanSpeeds.length > 0 };
  } else if (domain === "cover") {
    c.position = typeof a.current_position === "number" ? Math.round(a.current_position) : null;
    c.can = { open: can("open_cover"), close: can("close_cover"), stop: can("stop_cover"), position: can("set_cover_position") };
  } else if (domain === "fan") {
    c.percentage = typeof a.percentage === "number" ? Math.round(a.percentage) : null;
    c.presets = optionList(a.preset_modes);
    c.preset = cleanText(a.preset_mode, 40);
    c.oscillating = typeof a.oscillating === "boolean" ? a.oscillating : null;
    c.can = { speed: can("set_percentage"), oscillate: can("oscillate") && c.oscillating != null, preset: can("set_preset_mode") && c.presets.length > 0 };
  } else if (domain === "climate") {
    const limits = thermostatLimits(a.min_temp, a.max_temp, a.target_temp_step);
    c.temperature = typeof a.temperature === "number" ? a.temperature : null;
    c.current = typeof a.current_temperature === "number" ? roundTo(a.current_temperature, 1) : null;
    Object.assign(c, limits);
    c.hvacModes = optionList(a.hvac_modes).map((o) => ({ ...o, label: labels.hvacMode(o.value) }));
    c.presets = optionList(a.preset_modes);
    c.preset = cleanText(a.preset_mode, 40);
    c.action = typeof a.hvac_action === "string" ? labels.hvacAction(a.hvac_action) : null;
  } else if (domain === "select" || domain === "input_select") {
    c.options = optionList(a.options);
    // Garder pilotable même si options absentes momentanément (event HA incomplet).
    if (!c.options.length && state && state !== "unknown" && state !== "unavailable") {
      c.options = [{ value: state, label: labels.option(state) }];
    }
    c.readOnly = c.options.length === 0;
  } else if (domain === "number" || domain === "input_number") {
    const limits = numberLimits(a);
    c.value = numState(entity);
    c.unit = cleanText(a.unit_of_measurement, 12);
    if (limits) Object.assign(c, limits);
    c.readOnly = !limits;
    c.label = c.value == null ? labels.domain(domain, state) : `${String(roundTo(c.value, 2)).replace(".", ",")}${c.unit ? ` ${c.unit}` : ""}`;
  }
  return c;
}

const fr1 = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });

export function infoOf(entity, name) {
  const domain = domainOf(entity.entity_id);
  const state = entity.state;
  if (state === "unknown" || state === "unavailable" || state == null || state === "") return null;
  const a = entity.attributes || {};
  if (domain === "binary_sensor") return { name, value: labels.binary(state, a.device_class) };
  if (a.device_class === "timestamp") {
    const t = Date.parse(state);
    return Number.isFinite(t) ? { name, time: new Date(t).toISOString() } : null;
  }
  const n = numState(entity);
  const unit = cleanText(a.unit_of_measurement, 12);
  if (n != null) return { name, value: `${fr1.format(n)}${unit ? ` ${unit}` : ""}`, number: n, unit, deviceClass: a.device_class || null };
  return { name, value: labels.enumValue(cleanText(state, 60)) };
}

/**
 * Regroupe les entités en appareils et les appareils en pièces.
 * Zones et appareils du registre HA quand ils sont lisibles, sinon préfixes d'entity_id et groupes logiques.
 */
export function discover(states, { registry = null, exclude = () => false, vacuumAreas = null, areaNames = null, q10Prefs = null } = {}) {
  const names = registry?.areaNames?.size ? registry.areaNames : areaNames || new Map();
  const all = new Map();
  for (const entity of states instanceof Map ? states.values() : Object.values(states || {})) {
    if (entity?.entity_id) all.set(entity.entity_id, entity);
  }
  const reg = registry?.entityInfo;
  const kept = [];
  for (const [id, entity] of all) {
    const domain = domainOf(id);
    if (!CONTROL.has(domain) && !READ.has(domain) && !PERSONAL.has(domain) && !PICTURES.has(domain)) continue;
    if (exclude(id)) continue;
    const info = reg?.get(id);
    const personalKeep = isVacuumPersonalEntity(entity);
    // Ne pas masquer débit d'eau / parcours même s'ils sont « hidden » dans HA.
    if ((info?.hidden && !personalKeep) || (info?.category === "diagnostic" && !MAINTENANCE.test(id))) continue;
    if (TECHNICAL.some((re) => re.test(id))) continue;
    kept.push(entity);
  }

  const owners = kept.filter((e) => OWNERS.includes(domainOf(e.entity_id)) || PERSONAL.has(domainOf(e.entity_id)));
  const memo = new Map();
  const keyOf = (id) => {
    if (memo.has(id)) return memo.get(id);
    let key;
    const device = reg?.get(id)?.device;
    if (ATTACH[id] && all.has(ATTACH[id]) && ATTACH[id] !== id) key = keyOf(ATTACH[id]);
    else if (device) key = `d:${device}`;
    else {
      const obj = objectOf(id);
      let best = null;
      for (const owner of owners) {
        const ownerObj = objectOf(owner.entity_id);
        const linked = obj.startsWith(`${ownerObj}_`) || (obj === ownerObj && owner.entity_id < id);
        if (linked && (!best || ownerObj.length > objectOf(best).length)) best = owner.entity_id;
      }
      if (best) key = keyOf(best);
      else if (READ.has(domainOf(id)) || PICTURES.has(domainOf(id)) || domainOf(id) === "button") key = `t:${obj.split("_")[0]}`;
      else key = `e:${id}`;
    }
    memo.set(id, key);
    return key;
  };

  const groups = new Map();
  for (const entity of kept) {
    const key = keyOf(entity.entity_id);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(entity);
  }
  // Roborock : débit d'eau / cycles / parcours sont souvent des selects « config »
  // sur un autre préfixe ou sans device_id exploitable — on les rattache au vacuum.
  attachVacuumAccessories(groups, kept, reg);

  const devices = [];
  const allowed = new Set();
  const images = new Set();
  const q10States = new Map();
  const roomMeta = new Map();
  const areaOrder = registry?.areaNames ? [...registry.areaNames.keys()] : [];

  for (const [key, members] of groups) {
    if (members.some((e) => PERSONAL.has(domainOf(e.entity_id)))) continue;
    const controls = members.filter((e) => CONTROL.has(domainOf(e.entity_id)));
    const reads = members.filter((e) => READ.has(domainOf(e.entity_id)) && !MAINTENANCE.test(e.entity_id));
    const wear = members.filter((e) => READ.has(domainOf(e.entity_id)) && MAINTENANCE.test(e.entity_id));
    const picture = members.find((e) => PICTURES.has(domainOf(e.entity_id)));
    let primary = null;
    for (const domain of PRIMARY_ORDER) {
      primary = controls.find((e) => domainOf(e.entity_id) === domain && reg?.get(e.entity_id)?.category !== "config");
      if (primary) break;
    }
    if (!primary && controls.length === 1) primary = controls[0];

    const deviceName = key.startsWith("d:") ? registry?.deviceInfo?.get(key.slice(2))?.name : null;
    const rawNames = members.map(nameOf);
    const lead = commonLead(rawNames);
    const primaryName = primary ? nameOf(primary) : null;
    let name = primaryName || (deviceName && !deviceName.startsWith("_") ? deviceName : null) || lead || rawNames[0];
    name = pretty(name);
    const leads = [deviceName, primaryName?.split(/\s+/)[0], lead].filter(Boolean).sort((x, y) => y.length - x.length);
    const shortName = (entity) => frenchName(pretty(stripLead(nameOf(entity), leads)));

    const primaryControl = primary ? controlOf(primary, name) : null;
    if (primaryControl?.domain === "vacuum") {
      const mapped = vacuumAreas?.get(primary.entity_id);
      primaryControl.areas = (Array.isArray(mapped) ? mapped : []).map((id) => ({ id, name: names.get(id) || titleCase(id.replace(/_/g, " ")) }));
      primaryControl.areasKnown = Array.isArray(mapped);
      primaryControl.can.area = primaryControl.areas.length > 0 && supports(primary, "vacuum", "clean_area");
    }
    const settings = controls
      .filter((e) => e !== primary)
      .sort((x, y) => PRIMARY_ORDER.indexOf(domainOf(x.entity_id)) - PRIMARY_ORDER.indexOf(domainOf(y.entity_id)))
      .map((e) => controlOf(e, shortName(e), true));
    const infos = reads
      .map((e) => infoOf(e, shortName(e)))
      .filter(Boolean)
      .slice(0, 14);
    for (const control of [primaryControl, ...settings]) {
      if (control && !control.readOnly) allowed.add(control.entity_id);
    }
    if (!primaryControl && !settings.length && !infos.length) continue;
    const maintenance = wear
      .map((e) => infoOf(e, frenchName(pretty(stripLead(nameOf(e), leads))).replace(/^Temps d'utilisation (de la |du |de l'|des )?/i, "")))
      .filter(Boolean)
      .map((i) => ({ ...i, name: i.name.charAt(0).toUpperCase() + i.name.slice(1) }));
    let map = null;
    if (picture && primaryControl) {
      images.add(picture.entity_id);
      map = { entity_id: picture.entity_id, version: cleanText(picture.state, 40) || "0" };
    }
    let roles = null;
    if (primaryControl?.domain === "vacuum") {
      const selects = settings.filter((x) => (x.domain === "select" || x.domain === "input_select") && !x.readOnly);
      const mode = selects.find((x) => {
        if (isVacuumPersonalSetting(x) || classifyVacuumPersonalOptions(x.options)) return false;
        return CLEAN_MODE.test(x.entity_id) || CLEAN_MODE.test(x.name || "") || (x.options || []).some((o) => CLEAN_OPTIONS.has(o.value));
      });
      // Uniquement débit d'eau / cycles / parcours (pas le volume sonore, etc.).
      const personal = settings
        .filter((x) => {
          if (x.readOnly || x.entity_id === mode?.entity_id || !PERSONAL_DOMAINS.has(x.domain)) return false;
          if (VACUUM_ADVANCED.test(x.entity_id) || VACUUM_ADVANCED.test(x.name || "")) return false;
          return isVacuumPersonalSetting(x);
        })
        .sort(
          (a, b) =>
            vacuumPersonalRank(a.entity_id, a.name, a.options) - vacuumPersonalRank(b.entity_id, b.name, b.options) ||
            a.name.localeCompare(b.name, "fr"),
        );
      const present = new Set(personal.map((x) => x.entity_id));
      const mopMissing = disabledVacuumPersonal(reg, primary.entity_id, present);
      roles = {
        mode: mode?.entity_id || null,
        mop: personal.map((x) => x.entity_id),
        mopMissing,
      };
      // Libellés comme dans l'app Roborock (Débit d'eau · Moyen, Cycles · ×1, Parcours · Équilibré).
      for (const setting of personal) {
        const rawName = setting.name;
        const kind = classifyVacuumPersonalOptions(setting.options);
        setting.name = vacuumPersonalLabel(setting.entity_id, rawName);
        if (!Array.isArray(setting.options)) continue;
        if (kind === "water" || isWaterFlowSetting(setting.entity_id, rawName) || isWaterFlowSetting(setting.entity_id, setting.name)) {
          setting.options = setting.options.map((o) => ({ value: o.value, label: labels.waterFlow(o.value) }));
        } else if (kind === "route" || isMopRouteSetting(setting.entity_id, rawName) || isMopRouteSetting(setting.entity_id, setting.name)) {
          setting.options = setting.options.map((o) => ({ value: o.value, label: labels.mopRoute(o.value) }));
        } else if (kind === "cycles" || isCleanCyclesSetting(setting.entity_id, rawName) || isCleanCyclesSetting(setting.entity_id, setting.name)) {
          setting.options = setting.options.map((o) => ({ value: o.value, label: labels.cleanCycles(o.value) }));
        }
      }
      // Q10 : HA n'a pas les selects — pont Maison via vacuum.send_command.
      if (!personal.length && !mopMissing.length && primary) {
        const bridge = buildQ10MopBridge(primary, q10Prefs instanceof Map ? q10Prefs : new Map());
        if (bridge) {
          settings.push(...bridge.settings);
          for (const setting of bridge.settings) {
            allowed.add(setting.entity_id);
            allowed.add(primary.entity_id);
          }
          for (const [id, state] of bridge.states) q10States.set(id, state);
          roles.mop = bridge.mop;
          roles.mopBridge = "q10";
        }
      }
    }

    let battery = primaryControl?.battery ?? null;
    if (battery == null) {
      const sensor = reads.find((e) => e.attributes?.device_class === "battery" && numState(e) != null);
      if (sensor) battery = Math.round(numState(sensor));
    }

    const lead0 = primary || members[0];
    const info = reg?.get(lead0.entity_id);
    const areaId = info?.area || (key.startsWith("d:") ? registry?.deviceInfo?.get(key.slice(2))?.area : null);
    let room;
    if (areaId && registry?.areaNames?.has(areaId)) {
      room = { id: `a:${areaId}`, name: registry.areaNames.get(areaId), order: areaOrder.indexOf(areaId) };
    } else {
      const text = `${members.map((e) => e.entity_id).join(" ")} ${rawNames.join(" ")}`.toLowerCase();
      const hit = LOGICAL.find(([, , re]) => re.test(text));
      const [rid, rname] = hit ? hit : BY_DOMAIN[domainOf(lead0.entity_id)] || ["autres", "Autres"];
      room = { id: rid, name: rname, order: 1000 + LOGICAL_ORDER.indexOf(rid) };
    }
    roomMeta.set(room.id, room);

    const isOven = members.some((e) => e.entity_id === OVEN_POWER_ID);
    if (isOven) allowed.add(OVEN_POWER_ID);

    devices.push({
      id: key,
      name,
      room: room.id,
      kind: isOven ? "oven" : primaryControl?.domain || "sensor",
      category: isOven ? "cuisine" : CATEGORY_OF[primaryControl?.domain] || (primaryControl ? "autres" : "capteurs"),
      maintenance,
      map,
      roles,
      primary: primaryControl,
      settings,
      infos,
      battery,
    });
  }

  const kindRank = (d) => {
    const i = PRIMARY_ORDER.indexOf(d.primary?.domain);
    return i < 0 ? 99 : i;
  };
  devices.sort((x, y) => kindRank(x) - kindRank(y) || x.name.localeCompare(y.name, "fr"));
  const rooms = [...roomMeta.values()]
    .sort((x, y) => x.order - y.order || x.name.localeCompare(y.name, "fr"))
    .map((room) => ({ id: room.id, name: room.name, devices: devices.filter((d) => d.room === room.id).map((d) => d.id) }));

  const pick = (id) => (allowed.has(id) ? id : null);
  const categories = CATEGORIES.map(([id, name]) => ({ id, name, devices: devices.filter((d) => d.category === id).map((d) => d.id) })).filter((c) => c.devices.length);
  return {
    rooms,
    categories,
    images,
    devices,
    allowed,
    q10States,
    heatingIds: { climate: pick(CLIMATE_ID), planning: pick(SCRIPT_ID), soleil: pick(SOLEIL_ID), lune: pick(LUNE_ID) },
    usesAreas: Boolean(registry?.areaNames?.size),
  };
}
