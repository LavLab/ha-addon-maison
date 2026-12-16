#!/usr/bin/env node
/**
 * Contrôles minimaux avant push :
 * 1) syntaxe de tous les .js / .mjs de l'add-on
 * 2) démarrage rapide du serveur en mode démo (sans jeton HA)
 * 3) GET /api/state doit répondre 200
 *
 * Si data/ha-entities.json est absent (dépôt public sans export),
 * un fichier vide [] est créé le temps du test puis retiré.
 */
import { spawn } from "node:child_process";
import { readdirSync, statSync, writeFileSync, unlinkSync, existsSync } from "node:fs";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const ENTITIES = join(ROOT, "data", "ha-entities.json");
const PORT = Number(process.env.MAISON_CHECK_PORT) || 18765;
const HOST = "127.0.0.1";

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules") continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (/\.(js|mjs)$/.test(extname(name))) out.push(full);
  }
  return out;
}

function run(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"], ...opts });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (c) => {
      stdout += c;
    });
    child.stderr.on("data", (c) => {
      stderr += c;
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve({ stdout, stderr });
      else reject(new Error(`${cmd} ${args.join(" ")} → ${code}\n${stderr || stdout}`));
    });
  });
}

async function checkSyntax() {
  const files = walk(ROOT);
  for (const file of files) {
    await run(process.execPath, ["--check", file], { cwd: ROOT });
  }
  console.log(`[check] syntaxe OK (${files.length} fichiers)`);
}

async function waitReady(url, ms = 8000) {
  const start = Date.now();
  let last;
  while (Date.now() - start < ms) {
    try {
      const res = await fetch(url);
      if (res.ok) return res;
      last = new Error(`HTTP ${res.status}`);
    } catch (err) {
      last = err;
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw last || new Error("timeout");
}

async function smokeServer() {
  const created = !existsSync(ENTITIES);
  if (created) {
    writeFileSync(ENTITIES, "[]\n");
  }

  const child = spawn(process.execPath, ["server/maison.mjs"], {
    cwd: ROOT,
    env: {
      ...process.env,
      PORT: String(PORT),
      HOST,
      SUPERVISOR_TOKEN: "",
      HA_TOKEN: "",
      MAISON_OPTIONS: "",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  let logs = "";
  child.stdout.on("data", (c) => {
    logs += c;
  });
  child.stderr.on("data", (c) => {
    logs += c;
  });

  const stop = () =>
    new Promise((resolve) => {
      if (child.killed || child.exitCode != null) return resolve();
      child.once("exit", () => resolve());
      child.kill("SIGTERM");
      setTimeout(() => {
        if (child.exitCode == null) child.kill("SIGKILL");
      }, 2000).unref();
    });

  try {
    const res = await waitReady(`http://${HOST}:${PORT}/api/state`);
    const body = await res.json();
    if (!body || typeof body !== "object") throw new Error("réponse /api/state invalide");
    if (body.demo !== true) throw new Error("attendu mode démo (demo: true)");
    console.log(`[check] serveur démo OK sur ${HOST}:${PORT} (status=${body.status})`);
  } catch (err) {
    await stop();
    throw new Error(`démarrage démo échoué: ${err.message}\n${logs}`);
  } finally {
    await stop();
    if (created && existsSync(ENTITIES)) unlinkSync(ENTITIES);
  }
}

try {
  await checkSyntax();
  await smokeServer();
  console.log("[check] OK");
} catch (err) {
  console.error(`[check] ÉCHEC\n${err.message || err}`);
  process.exit(1);
}
