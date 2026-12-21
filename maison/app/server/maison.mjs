import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { commandErrorStatus, rateLimit, readJson, rejectCrossSite } from "../lib/guard.js";
import { hub } from "../lib/hub.js";
import { readOptions } from "../lib/options.js";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SUPERVISOR_IP = "172.30.32.2";
const INGRESS_PATH = /^\/api\/hassio_ingress\/[A-Za-z0-9_-]{1,128}$/;
const MAX_BODY = 4096;
const MAX_STREAMS = 40;

const TYPES = {
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
};

function assetTag(body) {
  return createHash("sha1").update(body).digest("hex").slice(0, 10);
}

function loadStatic() {
  const dir = join(ROOT, "public");
  const files = new Map();
  const walk = (folder) => {
    for (const name of readdirSync(folder)) {
      const full = join(folder, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (TYPES[extname(name)]) {
        files.set(`/${relative(dir, full).split(sep).join("/")}`, { body: readFileSync(full), type: TYPES[extname(name)] });
      }
    }
  };
  walk(dir);
  return files;
}

const STATIC = loadStatic();
const CSS_TAG = assetTag(STATIC.get("/app.css")?.body || Buffer.alloc(0));
const JS_TAG = assetTag(STATIC.get("/app.js")?.body || Buffer.alloc(0));
const TEMPLATE = readFileSync(join(ROOT, "ui", "index.html"), "utf8")
  .replace('href="app.css"', `href="app.css?v=${CSS_TAG}"`)
  .replace('src="app.js"', `src="app.js?v=${JS_TAG}"`);

export function ingressBase(header) {
  const value = Array.isArray(header) ? header[0] : header;
  return typeof value === "string" && INGRESS_PATH.test(value) ? `${value}/` : "/";
}

export function renderHtml(base) {
  return TEMPLATE.replace("<head>", `<head>\n  <base href="${base}">`);
}

function decorate(view, readonly) {
  return { ...view, readonly };
}

function send(res, status, body, type, extra = {}) {
  res.writeHead(status, {
    "content-type": type,
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    "referrer-policy": "no-referrer",
    ...extra,
  });
  res.end(body);
}

function sendJson(res, status, payload) {
  send(res, status, JSON.stringify(payload), "application/json; charset=utf-8");
}

async function sendWeb(res, response) {
  const headers = Object.fromEntries(response.headers);
  send(res, response.status, Buffer.from(await response.arrayBuffer()), headers["content-type"] || "application/json");
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        const err = new Error("large");
        err.status = 413;
        req.destroy();
        reject(err);
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function webHeaders(req) {
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (typeof value === "string") headers.set(key, value);
  }
  return headers;
}

async function handleCommand(req, res, readonly) {
  if (readonly) {
    sendJson(res, 403, { error: "Affichage en lecture seule." });
    return;
  }
  const headers = webHeaders(req);
  const blocked = rejectCrossSite({ headers });
  if (blocked) return sendWeb(res, blocked);
  if (!rateLimit()) {
    sendJson(res, 429, { error: "Trop de commandes, réessayez dans un instant." });
    return;
  }
  let body;
  try {
    const text = await readBody(req);
    headers.delete("content-length");
    body = await readJson(new Request("http://maison/api/command", { method: "POST", headers, body: text }));
  } catch (err) {
    const mapped = commandErrorStatus(err);
    sendJson(res, mapped.status, { error: mapped.error });
    return;
  }
  try {
    const result = await hub().command(body);
    if (result.error) {
      sendJson(res, result.status || 400, { error: result.error });
      return;
    }
    sendJson(res, 200, { ok: true, demo: result.demo, view: decorate(result.view, false) });
  } catch (err) {
    const mapped = commandErrorStatus(err);
    sendJson(res, mapped.status, { error: mapped.error });
  }
}

function handleStream(req, res, readonly, streams) {
  if (streams.size >= MAX_STREAMS) {
    sendJson(res, 503, { error: "Trop d'écrans connectés." });
    return;
  }
  res.writeHead(200, {
    "content-type": "text/event-stream; charset=utf-8",
    "cache-control": "no-cache, no-transform",
    "x-accel-buffering": "no",
    connection: "keep-alive",
  });
  res.write(`: ${" ".repeat(2048)}\n\n`);
  const write = (event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  const unsubscribe = hub().subscribe((view) => write("snapshot", decorate(view, readonly)));
  const ping = setInterval(() => write("ping", { ok: true }), 15_000);
  streams.add(res);
  req.on("close", () => {
    clearInterval(ping);
    unsubscribe();
    streams.delete(res);
  });
}

/**
 * mode "app": the Home Assistant ingress listener (authenticated HA users, commands allowed).
 * mode "kiosk": the optional LAN port for wall screens, always read-only.
 */
export function createMaisonServer({ mode, allowFrom = null }) {
  const readonly = mode === "kiosk";
  const streams = new Set();
  return createServer(async (req, res) => {
    try {
      if (allowFrom && (req.socket.remoteAddress || "").replace(/^::ffff:/, "") !== allowFrom) {
        sendJson(res, 403, { error: "Accès réservé à Home Assistant." });
        return;
      }
      const path = new URL(req.url || "/", "http://maison").pathname;
      if (req.method === "POST" && path === "/api/command") return await handleCommand(req, res, readonly);
      if (req.method !== "GET" && req.method !== "HEAD") {
        sendJson(res, 405, { error: "Méthode refusée." });
        return;
      }
      if (path === "/" || path === "/index.html" || path === "/tv" || path === "/m") {
        const base = readonly ? "/" : ingressBase(req.headers["x-ingress-path"]);
        send(res, 200, renderHtml(base), "text/html; charset=utf-8");
        return;
      }
      if (path === "/api/state") {
        sendJson(res, 200, decorate(await hub().snapshot(), readonly));
        return;
      }
      if (path === "/api/stream") return handleStream(req, res, readonly, streams);
      if (path === "/api/image") {
        const id = new URL(req.url || "/", "http://maison").searchParams.get("id") || "";
        const image = await hub().image(id).catch(() => undefined);
        if (image === null) return sendJson(res, 404, { error: "Introuvable." });
        if (!image) return sendJson(res, 502, { error: "Carte indisponible." });
        send(res, 200, image.body, image.type, { "cache-control": "private, max-age=10", "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'" });
        return;
      }
      const file = STATIC.get(path);
      if (file) {
        const ext = extname(path);
        // JS/CSS : pas de cache long — sinon une mise à jour HA peut laisser l'ancienne UI.
        const cache = ext === ".js" || ext === ".css" ? "no-cache" : "public, max-age=300";
        send(res, 200, file.body, file.type, { "cache-control": cache });
        return;
      }
      sendJson(res, 404, { error: "Introuvable." });
    } catch {
      if (!res.headersSent) sendJson(res, 500, { error: "Erreur du serveur." });
      else res.end();
    }
  });
}

function portOf(value) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 && n < 65536 ? n : null;
}

export function start() {
  const addon = Boolean(process.env.SUPERVISOR_TOKEN?.trim());
  const options = readOptions();
  const host = process.env.HOST || (addon ? "0.0.0.0" : "127.0.0.1");
  const appPort = portOf(process.env.PORT) || (addon ? 8098 : 3000);
  const kioskPort = portOf(options.kiosk_port) || portOf(process.env.KIOSK_PORT);
  const servers = [];

  const app = createMaisonServer({
    mode: "app",
    allowFrom: addon && process.env.MAISON_INGRESS_ONLY !== "0" ? SUPERVISOR_IP : null,
  });
  app.listen(appPort, host, () => console.log(`[maison] ingress ${host}:${appPort}${addon ? " (Supervisor)" : ""}`));
  servers.push(app);

  if (kioskPort && kioskPort !== appPort) {
    const kiosk = createMaisonServer({ mode: "kiosk" });
    kiosk.listen(kioskPort, host, () => console.log(`[maison] kiosque lecture seule ${host}:${kioskPort}`));
    servers.push(kiosk);
  } else if (kioskPort) {
    console.error("[maison] kiosk_port doit différer du port d'ingress, kiosque désactivé");
  }

  hub().subscribe(() => {});
  const stop = () => {
    for (const server of servers) server.close();
    setTimeout(() => process.exit(0), 500).unref();
  };
  process.on("SIGTERM", stop);
  process.on("SIGINT", stop);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) start();
