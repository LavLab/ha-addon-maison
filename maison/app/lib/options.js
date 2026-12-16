import { readFileSync } from "node:fs";

/** Options de l'add-on (/data/options.json, écrit par le Supervisor). Absent hors add-on. */
export function readOptions() {
  try {
    const parsed = JSON.parse(readFileSync(process.env.MAISON_OPTIONS || "/data/options.json", "utf8"));
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

/**
 * Entités à exclure : option exclude_entities de l'add-on, ou MAISON_EXCLUDE (séparées par des virgules) hors add-on.
 * Le joker * couvre une suite de caractères : « switch.robotord_* ».
 */
export function excludeMatcher(options = readOptions(), env = process.env.MAISON_EXCLUDE) {
  const raw = [];
  if (Array.isArray(options.exclude_entities)) raw.push(...options.exclude_entities);
  if (typeof env === "string") raw.push(...env.split(","));
  const patterns = raw
    .filter((p) => typeof p === "string")
    .map((p) => p.trim().toLowerCase())
    .filter((p) => /^[a-z0-9_.*]{1,255}$/.test(p))
    .map((p) => new RegExp(`^${p.replace(/\./g, "\\.").replace(/\*/g, "[a-z0-9_.]*")}$`));
  return (entityId) => patterns.some((re) => re.test(entityId));
}
