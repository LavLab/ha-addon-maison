/**
 * Rattache au robot les selects/numbers Roborock souvent « orphelins »
 * (entité config, autre préfixe d’id, registre incomplet).
 */
import { cleanText } from "./text.js";

const PERSONAL_DOMAINS = new Set(["select", "input_select", "number", "input_number"]);

/** Entités de personnalisation nettoyage (app Roborock : débit d'eau, cycles, parcours). */
export const VACUUM_PERSONAL_RE =
  /mop_intensity|mop_mode|cleaning_cycles|water_box_mode|water_flow|water_level|intensit|d[eé]bit|serpill|parcours|mop_route|cycles_de_nettoyage|nombre_de_cycles|cleaning_cycle|clean_count_mode|clean_count|\bcycles\b/;

const SKIP_RE =
  /ne_pas_deranger|do_not_disturb|\bdnd\b|status_light|voyant|\bled\b|child_lock|verrouill|selected_map|carte_selection|empty_mode|dust_collection|collecte|wash_mop|laver_la_serpill|button|bouton|cleaning_mode|mode_de_nettoyage/;

const domainOf = (id) => id.slice(0, id.indexOf("."));
const objectOf = (id) => id.slice(id.indexOf(".") + 1);

function nameOf(entity) {
  return cleanText(entity?.attributes?.friendly_name, 80) || objectOf(entity.entity_id);
}

export function isVacuumPersonalEntity(entity) {
  if (!entity?.entity_id || !PERSONAL_DOMAINS.has(domainOf(entity.entity_id))) return false;
  const hay = `${entity.entity_id} ${nameOf(entity)}`;
  if (SKIP_RE.test(hay)) return false;
  return VACUUM_PERSONAL_RE.test(hay);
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

    // Retirer de l'ancien groupe
    if (currentKey && groups.has(currentKey)) {
      const list = groups.get(currentKey);
      const idx = list.indexOf(entity);
      if (idx >= 0) list.splice(idx, 1);
      if (!list.length) groups.delete(currentKey);
    }
    target.members.push(entity);
  }
}

function findKey(groups, entityId) {
  for (const [key, members] of groups) {
    if (members.some((e) => e.entity_id === entityId)) return key;
  }
  return null;
}

/** Ordre d'affichage façon app Roborock : eau → cycles → parcours. */
export function vacuumPersonalRank(entityId, name) {
  const hay = `${entityId || ""} ${name || ""}`.toLowerCase();
  if (/mop_intensity|water_box|water_flow|water_level|intensit|d[eé]bit/.test(hay)) return 0;
  if (/cleaning_cycles|cycles_de_nettoyage|clean_count|\bcycles\b|passage/.test(hay)) return 1;
  if (/mop_mode|mode_de_la_serpill|parcours|mop_route|route/.test(hay)) return 2;
  return 3;
}
