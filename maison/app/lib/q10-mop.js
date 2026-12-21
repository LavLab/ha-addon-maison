/**
 * Contournement Roborock Q10 (protocole B01) : Home Assistant n'expose pas les
 * selects débit d'eau / cycles / parcours, mais vacuum.send_command accepte les
 * DP WATER_LEVEL, CLEAN_COUNT et CLEAN_LINE (python-roborock / HA core).
 */

import { labels } from "./labels.js";

const Q10_FAN = new Set(["off", "quiet", "balanced", "turbo", "max", "max_plus"]);

/** Prefixe des selects virtuels Maison → vacuum.send_command. */
export const Q10_SELECT_RE = /^select\.maison_q10_(water|cycles|route)_(.+)$/;

/**
 * Codes DP Q10 (B01_Q10_DP). Home Assistant vacuum.send_command n'accepte en
 * pratique que des params objet : un entier est avalé sans effet. On passe donc
 * toujours par dpCommon ({ "<code>": valeur }), comme set_clean_line / switches.
 */
const SPECS = [
  {
    kind: "water",
    dp: 124, // WATER_LEVEL
    name: "Débit d'eau",
    defaultValue: "medium",
    options: [
      { value: "off", code: 0 },
      { value: "low", code: 1 },
      { value: "medium", code: 2 },
      { value: "high", code: 3 },
    ],
    label: (v) => labels.waterFlow(v),
  },
  {
    kind: "cycles",
    dp: 136, // CLEAN_COUNT
    name: "Cycles",
    defaultValue: "once",
    options: [
      { value: "once", code: 1 },
      { value: "twice", code: 2 },
      { value: "three_times", code: 3 },
    ],
    label: (v) => labels.cleanCycles(v),
  },
  {
    kind: "route",
    dp: 78, // CLEAN_LINE
    name: "Parcours de nettoyage",
    defaultValue: "daily",
    options: [
      { value: "fast", code: 0 },
      { value: "daily", code: 1 },
      { value: "fine", code: 2 },
    ],
    label: (v) => labels.mopRoute(v),
  },
];

const SPEC_BY_KIND = Object.fromEntries(SPECS.map((s) => [s.kind, s]));

/** Signature fan_speed_list du Q10 (YXFanLevel), distincte des V1. */
export function isQ10Vacuum(entity) {
  if (!entity?.entity_id?.startsWith("vacuum.")) return false;
  const list = entity.attributes?.fan_speed_list;
  if (!Array.isArray(list) || list.length < 5) return false;
  const set = new Set(list.map((v) => String(v).toLowerCase()));
  return set.has("off") && set.has("max_plus") && [...Q10_FAN].every((v) => set.has(v));
}

export function q10SelectId(kind, vacuumEntityId) {
  const slug = vacuumEntityId.slice(vacuumEntityId.indexOf(".") + 1);
  return `select.maison_q10_${kind}_${slug}`;
}

export function parseQ10Select(entityId) {
  const m = typeof entityId === "string" ? Q10_SELECT_RE.exec(entityId) : null;
  if (!m) return null;
  return { kind: m[1], vacuumEntityId: `vacuum.${m[2]}`, spec: SPEC_BY_KIND[m[1]] };
}

/**
 * Builds synthetic select controls + slim states when HA has no mop selects
 * for a Q10 robot.
 */
export function buildQ10MopBridge(vacuumEntity, prefs = new Map()) {
  if (!isQ10Vacuum(vacuumEntity)) return null;
  const vacuumId = vacuumEntity.entity_id;
  const settings = [];
  const states = new Map();
  const mop = [];

  for (const spec of SPECS) {
    const entityId = q10SelectId(spec.kind, vacuumId);
    const preferred = prefs.get(entityId);
    const state =
      typeof preferred === "string" && spec.options.some((o) => o.value === preferred)
        ? preferred
        : spec.defaultValue;
    const options = spec.options.map((o) => ({ value: o.value, label: spec.label(o.value) }));
    settings.push({
      entity_id: entityId,
      domain: "select",
      name: spec.name,
      state,
      label: labels.option(state),
      available: vacuumEntity.state !== "unavailable",
      on: false,
      confirm: false,
      options,
      readOnly: false,
      q10: { vacuumEntityId: vacuumId, dp: spec.dp, kind: spec.kind },
    });
    states.set(entityId, {
      entity_id: entityId,
      state,
      attributes: {
        friendly_name: spec.name,
        options: spec.options.map((o) => o.value),
        maison_q10: true,
        maison_q10_vacuum: vacuumId,
        maison_q10_dp: spec.dp,
      },
    });
    mop.push(entityId);
  }

  return { settings, states, mop };
}

/** Maps a synthetic select_option to vacuum.send_command payload, or null. */
export function resolveQ10SelectOption(entityId, option, ctx) {
  const parsed = parseQ10Select(entityId);
  if (!parsed?.spec) return null;
  const { vacuumEntityId, spec } = parsed;
  if (!ctx?.allowed?.has(entityId)) return { error: "Appareil inconnu.", status: 403 };
  if (!ctx?.allowed?.has(vacuumEntityId)) return { error: "Appareil inconnu.", status: 403 };
  const vacuum = ctx.get(vacuumEntityId);
  if (!vacuum) return { error: "Appareil inconnu.", status: 403 };
  if (vacuum.state === "unavailable") return { error: "Appareil indisponible pour le moment.", status: 409 };
  if (!isQ10Vacuum(vacuum)) return { error: "Commande refusée.", status: 403 };
  const choice = typeof option === "string" ? option.trim() : "";
  const hit = spec.options.find((o) => o.value === choice);
  if (!hit) return { error: "Choix inconnu." };
  return {
    domain: "vacuum",
    service: "send_command",
    entity_id: vacuumEntityId,
    data: {
      entity_id: vacuumEntityId,
      command: "COMMON",
      params: { [String(spec.dp)]: hit.code },
    },
    q10Select: { entity_id: entityId, option: hit.value },
  };
}
