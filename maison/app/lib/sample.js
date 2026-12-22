import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();

/** Instant approximatif de l'export (fin de cuisson 20:25 UTC, 4 min restantes). */
export const EXPORTED_AT = "2026-12-15T20:21:00.000Z";

/**
 * Température ambiante absente de l'export (elle vit dans les attributs du climat,
 * non inclus dans le fichier). Valeur illustrée, marquée comme telle dans l'interface.
 */
export const ILLUSTRATIVE_AMBIENT = 18.4;

/**
 * Bornes absentes de l'export (il ne contient pas les attributs) mais nécessaires pour régler
 * les températures Présent et Absent dans l'exemple. Mêmes bornes que le thermostat.
 */
const SAMPLE_ATTRIBUTES = {
  "input_number.temperature_soleil": { min: 5, max: 35, step: 0.5, mode: "box" },
  "input_number.temperature_lune": { min: 5, max: 35, step: 0.5, mode: "box" },
  "vacuum.robotord": { fan_speed: "balanced", fan_speed_list: ["quiet", "balanced", "turbo", "max"] },
  "select.robotord_mode_de_nettoyage": { options: ["vacuum", "vac_and_mop", "mop"] },
};

/** Zones d'exemple et pièces associées au robot, pour essayer le nettoyage par pièce sans Home Assistant. */
export const SAMPLE_AREAS = new Map([
  ["salon", "Salon"],
  ["cuisine", "Cuisine"],
  ["chambre", "Chambre"],
  ["escalier", "Escalier"],
]);
export const SAMPLE_VACUUM_AREAS = new Map([["vacuum.robotord", ["salon", "cuisine", "chambre"]]]);

export function loadSampleEntities() {
  const file = join(root, "data", "ha-entities.json");
  if (!existsSync(file)) return new Map();
  const list = JSON.parse(readFileSync(file, "utf8"));
  const states = new Map();
  for (const entity of list) {
    states.set(entity.entity_id, {
      entity_id: entity.entity_id,
      state: entity.state,
      attributes: {
        friendly_name: entity.name,
        unit_of_measurement: entity.unit,
        device_class: entity.device_class,
        ...SAMPLE_ATTRIBUTES[entity.entity_id],
      },
    });
  }
  return states;
}

export function demoMap() {
  return readFileSync(join(root, "data", "demo-map.svg"));
}

export function sampleConfig() {
  return {
    location_name: "Maison",
    time_zone: "Europe/Paris",
    version: "2026.11.3",
  };
}

/** Courbe déterministe, pour l'exemple seulement. Le dernier point rejoint l'ambiante illustrée. */
export function illustrativeSeries() {
  const end = Date.parse(EXPORTED_AT);
  const points = [];
  for (let i = 0; i < 24; i += 1) {
    const t = new Date(end - (23 - i) * 60 * 60 * 1000).toISOString();
    const k = i / 23;
    const wave = Math.sin(i / 3.1) * 0.12;
    const v = Math.round((19.6 - k * 1.2 + wave) * 10) / 10;
    points.push({ t, v });
  }
  points[points.length - 1].v = ILLUSTRATIVE_AMBIENT;
  return points;
}
