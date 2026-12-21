/**
 * Rattache au robot les selects/numbers Roborock souvent « orphelins »
 * (entité config, autre préfixe d’id, registre incomplet, options en libellés FR).
 */
import { cleanText } from "./text.js";

const PERSONAL_DOMAINS = new Set(["select", "input_select", "number", "input_number"]);

/** Entités de personnalisation nettoyage (app Roborock : débit d'eau, cycles, parcours). */
export const VACUUM_PERSONAL_RE =
  /mop_intensity|mop_mode|cleaning_cycles|cleaning_route|water_box_mode|water_flow|water_level|intensit|d[eé]bit|serpill|parcours|mop_route|cycles_de_nettoyage|nombre_de_cycles|cleaning_cycle|clean_count_mode|clean_count|\bcycles\b/;

const SKIP_RE =
  /ne_pas_deranger|do_not_disturb|\bdnd\b|status_light|voyant|\bled\b|child_lock|verrouill|selected_map|carte_selection|empty_mode|dust_collection|collecte|wash_mop|laver_la_serpill|button|bouton|cleaning_mode|mode_de_nettoyage|\bvolume\b|sound_volume/;

const WATER_OPTION = new Set([
  "off",
  "min",
  "slight",
  "mild",
  "low",
  "medium",
  "moderate",
  "standard",
  "high",
  "intense",
  "max",
  "extreme",
  "custom",
  "custom_water_flow",
  "arrêt",
  "arret",
  "faible",
  "léger",
  "leger",
  "moyen",
  "élevé",
  "eleve",
  "personnalisé",
  "personnalise",
]);

const ROUTE_OPTION = new Set([
  "fast",
  "standard",
  "deep",
  "deep_plus",
  "custom",
  "smart_mode",
  "rapide",
  "équilibré",
  "equilibre",
  "profond",
  "profond+",
  "personnalisé",
  "personnalise",
  "intelligent",
]);

const CYCLE_OPTION = new Set(["1", "2", "once", "twice", "one", "two", "×1", "×2", "x1", "x2"]);

const CLEAN_OPTION = new Set(["vacuum", "mop", "vac_and_mop", "vacuum_and_mop", "mop_after_vacuum", "aspirateur", "serpillière", "serpilliere"]);

const domainOf = (id) => id.slice(0, id.indexOf("."));
const objectOf = (id) => id.slice(id.indexOf(".") + 1);

function nameOf(entity) {
  return cleanText(entity?.attributes?.friendly_name, 80) || objectOf(entity.entity_id);
}

function optionValues(entityOrControl) {
  const raw = entityOrControl?.attributes?.options || entityOrControl?.options || [];
  return (Array.isArray(raw) ? raw : [])
    .map((o) => String(typeof o === "string" ? o : o?.value ?? "").trim().toLowerCase())
    .filter(Boolean);
}

/**
 * Classifie un select d’après ses options (y compris libellés FR de l’intégration Roborock).
 * @returns {"water"|"route"|"cycles"|null}
 */
export function classifyVacuumPersonalOptions(options) {
  const vals = (Array.isArray(options) ? options : [])
    .map((o) => String(typeof o === "string" ? o : o?.value ?? "").trim().toLowerCase())
    .filter(Boolean);
  if (!vals.length) return null;
  const set = new Set(vals);
  if ([...set].some((v) => CLEAN_OPTION.has(v))) return null;

  const waterHits = vals.filter((v) => WATER_OPTION.has(v)).length;
  const routeHits = vals.filter((v) => ROUTE_OPTION.has(v)).length;
  const cycleHits = vals.filter((v) => CYCLE_OPTION.has(v)).length;

  if (set.has("mild") || set.has("moderate") || set.has("intense") || set.has("custom_water_flow") || set.has("léger") || set.has("leger")) {
    return "water";
  }
  if (set.has("deep_plus") || set.has("profond+")) return "route";
  if (vals.length <= 3 && cycleHits >= 2 && waterHits === 0 && routeHits === 0) return "cycles";
  if (waterHits >= 2 && waterHits >= routeHits && !set.has("quiet") && !set.has("turbo")) return "water";
  if (routeHits >= 2 && routeHits >= waterHits) return "route";
  if (set.has("low") && set.has("medium") && set.has("high") && !set.has("quiet") && !set.has("balanced")) return "water";
  if (set.has("fast") && set.has("deep") && (set.has("standard") || set.has("équilibré") || set.has("equilibre"))) return "route";
  return null;
}

export function isVacuumPersonalEntity(entity) {
  if (!entity?.entity_id || !PERSONAL_DOMAINS.has(domainOf(entity.entity_id))) return false;
  const hay = `${entity.entity_id} ${nameOf(entity)}`;
  if (SKIP_RE.test(hay)) return false;
  if (VACUUM_PERSONAL_RE.test(hay)) return true;
  return classifyVacuumPersonalOptions(optionValues(entity)) != null;
}

export function isVacuumPersonalSetting(setting) {
  if (!setting?.entity_id || !PERSONAL_DOMAINS.has(setting.domain || domainOf(setting.entity_id))) return false;
  const hay = `${setting.entity_id} ${setting.name || ""}`;
  if (SKIP_RE.test(hay)) return false;
  if (VACUUM_PERSONAL_RE.test(hay)) return true;
  return classifyVacuumPersonalOptions(setting.options) != null;
}

/**
 * Fusionne dans chaque groupe vacuum les accessoires personnels trouvés ailleurs.
 * S'il n'y a qu'un seul aspirateur, tout accessoire reconnu lui est rattaché.
 */
export function attachVacuumAccessories(groups, kept, reg) {
  const vacuumEntries = [];
  for (const [key, members] of groups) {
    const vacuum = members.find((e) => domainOf(e.entity_id) === "vacuum");
    if (vacuum) vacuumEntries.push({ key, members, vacuum });
  }
  if (!vacuumEntries.length) return;

  const alone = vacuumEntries.length === 1 ? vacuumEntries[0] : null;

  for (const entity of kept) {
    if (!isVacuumPersonalEntity(entity)) continue;
    const currentKey = findKey(groups, entity.entity_id);
    const alreadyOnVacuum = vacuumEntries.some((v) => v.key === currentKey);
    if (alreadyOnVacuum) continue;

    let target = null;
    const deviceId = reg?.get(entity.entity_id)?.device;
    if (deviceId) {
      target = vacuumEntries.find((v) => reg?.get(v.vacuum.entity_id)?.device === deviceId) || null;
    }
    if (!target) {
      const obj = objectOf(entity.entity_id);
      target =
        vacuumEntries.find((v) => {
          const slug = objectOf(v.vacuum.entity_id);
          return obj.startsWith(`${slug}_`) || obj.includes(slug);
        }) || null;
    }
    if (!target && alone) target = alone;
    if (!target) continue;

    if (currentKey && groups.has(currentKey)) {
      const list = groups.get(currentKey);
      const idx = list.indexOf(entity);
      if (idx >= 0) list.splice(idx, 1);
      if (!list.length) groups.delete(currentKey);
    }
    target.members.push(entity);
  }
}

/**
 * Entités Roborock débit/cycles/parcours désactivées dans HA (absentes des états).
 */
export function disabledVacuumPersonal(reg, vacuumEntityId, presentIds = new Set()) {
  if (!reg?.size || !vacuumEntityId) return [];
  const vacuumDevice = reg.get(vacuumEntityId)?.device || null;
  const out = [];
  for (const [id, info] of reg) {
    if (!info?.disabled) continue;
    if (!PERSONAL_DOMAINS.has(domainOf(id))) continue;
    if (presentIds.has(id)) continue;
    const hay = `${id} ${info.name || ""}`;
    if (SKIP_RE.test(hay) || !VACUUM_PERSONAL_RE.test(hay)) continue;
    if (vacuumDevice && info.device && info.device !== vacuumDevice) continue;
    if (!vacuumDevice && info.device) continue;
    out.push({
      entity_id: id,
      name: vacuumPersonalTitle(id, info.name),
    });
  }
  out.sort((a, b) => vacuumPersonalRank(a.entity_id, a.name) - vacuumPersonalRank(b.entity_id, b.name));
  return out;
}

function vacuumPersonalTitle(entityId, name) {
  const hay = `${entityId || ""} ${name || ""}`.toLowerCase();
  if (/mop_intensity|water_box|water_flow|water_level|intensit|d[eé]bit/.test(hay)) return "Débit d'eau";
  if (/cleaning_cycles|cycles_de_nettoyage|clean_count|\bcycles\b/.test(hay)) return "Cycles";
  if (/mop_mode|mode_de_la_serpill|parcours|mop_route|cleaning_route|route/.test(hay)) return "Parcours de nettoyage";
  return cleanText(name, 60) || "Réglage serpillière";
}

function findKey(groups, entityId) {
  for (const [key, members] of groups) {
    if (members.some((e) => e.entity_id === entityId)) return key;
  }
  return null;
}

/** Ordre d'affichage façon app Roborock : eau → cycles → parcours. */
export function vacuumPersonalRank(entityId, name, options) {
  const kind = classifyVacuumPersonalOptions(options);
  if (kind === "water") return 0;
  if (kind === "cycles") return 1;
  if (kind === "route") return 2;
  const hay = `${entityId || ""} ${name || ""}`.toLowerCase();
  if (/mop_intensity|water_box|water_flow|water_level|intensit|d[eé]bit/.test(hay)) return 0;
  if (/cleaning_cycles|cycles_de_nettoyage|clean_count|\bcycles\b|passage/.test(hay)) return 1;
  if (/mop_mode|mode_de_la_serpill|parcours|mop_route|cleaning_route|route/.test(hay)) return 2;
  return 3;
}
