export function cleanText(value, max = 160) {
  if (value == null) return null;
  if (typeof value !== "string" && typeof value !== "number") return null;
  const s = String(value)
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .trim();
  if (!s || s === "unknown" || s === "unavailable" || s === "none") return null;
  return s.slice(0, max);
}

export function numState(entity) {
  if (!entity) return null;
  const s = entity.state;
  if (s == null || s === "unknown" || s === "unavailable" || s === "none" || s === "") return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export function attrNum(entity, key) {
  const value = entity?.attributes?.[key];
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const n = Number(value);
    if (Number.isFinite(n)) return n;
  }
  return null;
}

export function roundTo(value, digits) {
  if (value == null || !Number.isFinite(value)) return null;
  const p = 10 ** digits;
  return Math.round(value * p) / p;
}

export function isOn(entity) {
  return entity?.state === "on";
}

export function presence(entity) {
  if (!entity) return "missing";
  if (entity.state === "unavailable") return "unavailable";
  if (entity.state === "unknown" || entity.state == null || entity.state === "") return "unknown";
  return "ok";
}

export function stateOf(entity) {
  if (!entity || typeof entity.state !== "string" || entity.state === "") return "unknown";
  return entity.state.slice(0, 80);
}

export function durationMinutes(entity) {
  const n = numState(entity);
  if (n == null) return null;
  const unit = entity.attributes?.unit_of_measurement;
  if (unit === "h" || unit === "hr") return n * 60;
  if (unit === "s" || unit === "sec") return n / 60;
  return n;
}

export function isoStamp(entity) {
  const s = entity?.state;
  if (typeof s !== "string") return null;
  const t = Date.parse(s);
  if (!Number.isFinite(t)) return null;
  return new Date(t).toISOString();
}
