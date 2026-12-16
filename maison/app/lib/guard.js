const MAX_BODY = 4096;
const hits = [];

export function rejectCrossSite(request) {
  const site = (request.headers.get("sec-fetch-site") || "").toLowerCase();
  if (site) {
    if (site === "same-origin" || site === "none") return null;
    return json(403, "Requête refusée.");
  }
  const origin = request.headers.get("origin");
  if (!origin || origin === "null") return json(403, "Requête refusée.");
  return null;
}

export function rateLimit(now = Date.now()) {
  while (hits.length && hits[0] < now - 10_000) hits.shift();
  if (hits.length >= 30) return false;
  hits.push(now);
  return true;
}

export async function readJson(request) {
  const type = request.headers.get("content-type");
  if (type && !type.toLowerCase().includes("application/json")) {
    const err = new Error("type");
    err.status = 415;
    throw err;
  }
  const declared = Number(request.headers.get("content-length") || 0);
  if (Number.isFinite(declared) && declared > MAX_BODY) {
    const err = new Error("large");
    err.status = 413;
    throw err;
  }
  const text = await request.text();
  if (text.length > MAX_BODY) {
    const err = new Error("large");
    err.status = 413;
    throw err;
  }
  if (!text.trim()) {
    const err = new Error("empty");
    err.status = 400;
    throw err;
  }
  try {
    return JSON.parse(text);
  } catch {
    const err = new Error("json");
    err.status = 400;
    throw err;
  }
}

export function json(status, error) {
  return Response.json({ error }, { status, headers: { "cache-control": "no-store" } });
}

export function commandErrorStatus(err) {
  if (err?.status === 401) return { status: 401, error: "Jeton Home Assistant refusé." };
  if (err?.status === 413) return { status: 413, error: "Requête refusée." };
  if (err?.status === 415 || err?.status === 400) return { status: err.status, error: "Requête illisible." };
  return { status: 502, error: "Home Assistant injoignable." };
}
