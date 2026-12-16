import { cleanText } from "./text.js";

/**
 * Registres de Home Assistant réduits à ce qui sert au regroupement :
 * nom des zones, zone et nom des appareils, catégorie et masquage des entités.
 * Accepte config/entity_registry/list_for_display (format compact) ou config/entity_registry/list.
 */
export function normalizeRegistry({ areas, devices, entities } = {}) {
  const areaNames = new Map();
  for (const area of Array.isArray(areas) ? areas : []) {
    const name = cleanText(area?.name, 60);
    if (typeof area?.area_id === "string" && name) areaNames.set(area.area_id, name);
  }
  const deviceInfo = new Map();
  for (const device of Array.isArray(devices) ? devices : []) {
    if (typeof device?.id !== "string") continue;
    deviceInfo.set(device.id, {
      area: typeof device.area_id === "string" ? device.area_id : null,
      name: cleanText(device.name_by_user, 80) || cleanText(device.name, 80),
    });
  }
  const entityInfo = new Map();
  const categories = entities && typeof entities === "object" && !Array.isArray(entities) ? entities.entity_categories || {} : {};
  const list = Array.isArray(entities) ? entities : Array.isArray(entities?.entities) ? entities.entities : [];
  for (const entry of list) {
    const id = entry?.ei ?? entry?.entity_id;
    if (typeof id !== "string") continue;
    const category = entry.ec != null ? categories[entry.ec] ?? null : entry.entity_category ?? null;
    entityInfo.set(id, {
      device: entry.di ?? entry.device_id ?? null,
      area: entry.ai ?? entry.area_id ?? null,
      category: typeof category === "string" ? category : null,
      hidden: Boolean(entry.hb ?? entry.hidden_by),
    });
  }
  if (!areaNames.size && !deviceInfo.size && !entityInfo.size) return null;
  return { areaNames, deviceInfo, entityInfo };
}
