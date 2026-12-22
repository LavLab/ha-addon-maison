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

async function checkVacuumAccessories() {
  const { discover } = await import("../lib/devices.js");
  const { resolveCommand } = await import("../lib/commands.js");

  const states = new Map([
    [
      "vacuum.robotord",
      {
        entity_id: "vacuum.robotord",
        state: "docked",
        attributes: {
          friendly_name: "Robotord",
          fan_speed: "balanced",
          fan_speed_list: ["quiet", "balanced", "turbo", "max"],
          supported_features: 20476,
        },
      },
    ],
    [
      "select.robotord_mode_de_nettoyage",
      {
        entity_id: "select.robotord_mode_de_nettoyage",
        state: "vac_and_mop",
        attributes: { friendly_name: "Mode de nettoyage", options: ["vacuum", "vac_and_mop", "mop"] },
      },
    ],
    // Orphelins (autre préfixe, pas de device_id) — cas réel Roborock / renommage.
    [
      "select.roborock_s8_mop_intensity",
      {
        entity_id: "select.roborock_s8_mop_intensity",
        state: "medium",
        attributes: { friendly_name: "Mop intensity", options: ["low", "medium", "high"] },
      },
    ],
    [
      "select.roborock_s8_mop_mode",
      {
        entity_id: "select.roborock_s8_mop_mode",
        state: "standard",
        attributes: { friendly_name: "Mop mode", options: ["fast", "standard", "deep"] },
      },
    ],
    [
      "select.roborock_s8_cleaning_cycles",
      {
        entity_id: "select.roborock_s8_cleaning_cycles",
        state: "1",
        attributes: { friendly_name: "Cleaning cycles", options: ["1", "2"] },
      },
    ],
  ]);

  const discovery = discover(states);
  const vac = discovery.devices.find((d) => d.primary?.domain === "vacuum");
  if (!vac) throw new Error("robot introuvable après discover");
  if (!vac.roles?.mop || vac.roles.mop.length !== 3) {
    throw new Error(`rôles mop attendus ×3, reçu ${JSON.stringify(vac.roles?.mop)}`);
  }
  const order = vac.roles.mop.map((id) => id.replace(/^select\.roborock_s8_/, ""));
  if (order.join(",") !== "mop_intensity,cleaning_cycles,mop_mode") {
    throw new Error(`ordre Roborock incorrect: ${order.join(",")}`);
  }
  for (const id of vac.roles.mop) {
    if (!discovery.allowed.has(id)) throw new Error(`${id} absent de allowed`);
  }
  const water = vac.settings.find((s) => s.entity_id.endsWith("mop_intensity"));
  if (water?.name !== "Débit d'eau") throw new Error(`libellé eau: ${water?.name}`);
  if (water.options?.find((o) => o.value === "medium")?.label !== "Moyen") {
    throw new Error("libellé option Moyen manquant");
  }
  const route = vac.settings.find((s) => s.entity_id.endsWith("mop_mode"));
  if (route?.name !== "Parcours de nettoyage") throw new Error(`libellé parcours: ${route?.name}`);
  if (route.options?.find((o) => o.value === "standard")?.label !== "Équilibré") {
    throw new Error("libellé option Équilibré manquant");
  }
  const cycles = vac.settings.find((s) => s.entity_id.endsWith("cleaning_cycles"));
  if (cycles?.name !== "Cycles") throw new Error(`libellé cycles: ${cycles?.name}`);

  const cmd = resolveCommand(
    { entity_id: "select.roborock_s8_mop_intensity", service: "select_option", data: { option: "high" } },
    { get: (id) => states.get(id) || null, allowed: discovery.allowed, areasOf: () => [] },
  );
  if (cmd.error) throw new Error(`commande débit d'eau refusée: ${cmd.error}`);
  if (cmd.data?.option !== "high") throw new Error("option high non transmise");

  // Volume sonore ne doit PAS apparaître dans la personnalisation serpillière.
  states.set("number.robotord_volume", {
    entity_id: "number.robotord_volume",
    state: "32",
    attributes: { friendly_name: "Volume", min: 0, max: 100, step: 1, unit_of_measurement: "%" },
  });
  // Options FR (comme HA traduit parfois les états).
  states.set("select.orphelin_intensite", {
    entity_id: "select.orphelin_intensite",
    state: "Moyen",
    attributes: { friendly_name: "Réglage", options: ["Faible", "Moyen", "Élevé"] },
  });
  const discovery2 = discover(states, {
    registry: {
      areaNames: new Map(),
      deviceInfo: new Map([["dev1", { area: null, name: "Robotord" }]]),
      entityInfo: new Map([
        ["vacuum.robotord", { device: "dev1", area: null, category: null, hidden: false, disabled: false, name: "Robotord" }],
        ["number.robotord_volume", { device: "dev1", area: null, category: "config", hidden: false, disabled: false, name: "Volume" }],
        ["select.robotord_mop_intensity_off", { device: "dev1", area: null, category: "config", hidden: false, disabled: true, name: "Mop intensity" }],
      ]),
    },
  });
  const vac2 = discovery2.devices.find((d) => d.primary?.domain === "vacuum");
  if (vac2.roles.mop.includes("number.robotord_volume")) throw new Error("volume sonore à tort dans mop");
  if (!vac2.roles.mop.includes("select.orphelin_intensite")) throw new Error("options FR non détectées");
  if (!vac2.roles.mopMissing?.some((m) => m.entity_id.endsWith("mop_intensity_off"))) {
    throw new Error("entité désactivée non signalée");
  }

  console.log("[check] accessoires Roborock OK (rattachement + labels + commande + volume exclu)");
}

async function checkQ10MopBridge() {
  const { discover } = await import("../lib/devices.js");
  const { resolveCommand } = await import("../lib/commands.js");

  const states = new Map([
    [
      "vacuum.robotord",
      {
        entity_id: "vacuum.robotord",
        state: "docked",
        attributes: {
          friendly_name: "Robotord",
          fan_speed: "balanced",
          fan_speed_list: ["off", "quiet", "balanced", "turbo", "max", "max_plus"],
          supported_features: 29500,
        },
      },
    ],
    [
      "select.robotord_mode_de_nettoyage",
      {
        entity_id: "select.robotord_mode_de_nettoyage",
        state: "vac_and_mop",
        attributes: { friendly_name: "Mode de nettoyage", options: ["vacuum", "vac_and_mop", "mop"] },
      },
    ],
  ]);

  const discovery = discover(states);
  const vac = discovery.devices.find((d) => d.primary?.domain === "vacuum");
  if (!vac) throw new Error("Q10: robot introuvable");
  if (vac.roles?.mopBridge !== "q10") throw new Error(`Q10: pont attendu, reçu ${vac.roles?.mopBridge}`);
  if (!vac.roles?.mop || vac.roles.mop.length !== 3) {
    throw new Error(`Q10: rôles mop ×3 attendus, reçu ${JSON.stringify(vac.roles?.mop)}`);
  }
  const expected = [
    "select.maison_q10_water_robotord",
    "select.maison_q10_cycles_robotord",
    "select.maison_q10_route_robotord",
  ];
  if (vac.roles.mop.join(",") !== expected.join(",")) {
    throw new Error(`Q10: ids incorrects ${vac.roles.mop.join(",")}`);
  }
  for (const id of expected) {
    if (!discovery.allowed.has(id)) throw new Error(`Q10: ${id} absent de allowed`);
    if (!discovery.q10States?.has(id)) throw new Error(`Q10: état virtuel manquant pour ${id}`);
  }
  const water = vac.settings.find((s) => s.entity_id === expected[0]);
  if (water?.name !== "Débit d'eau") throw new Error(`Q10 libellé eau: ${water?.name}`);
  if (water.options?.find((o) => o.value === "medium")?.label !== "Moyen") {
    throw new Error("Q10: libellé Moyen manquant");
  }

  const cmd = resolveCommand(
    { entity_id: expected[0], service: "select_option", data: { option: "high" } },
    {
      get: (id) => states.get(id) || discovery.q10States.get(id) || null,
      allowed: discovery.allowed,
      areasOf: () => [],
    },
  );
  if (cmd.error) throw new Error(`Q10 commande refusée: ${cmd.error}`);
  if (cmd.domain !== "vacuum" || cmd.service !== "send_command") {
    throw new Error(`Q10: send_command attendu, reçu ${cmd.domain}.${cmd.service}`);
  }
  // HA avale les params entiers : il faut dpCommon { "124": 3 }.
  if (cmd.data?.command !== "COMMON" || cmd.data?.params?.["124"] !== 3) {
    throw new Error(`Q10 payload incorrect: ${JSON.stringify(cmd.data)}`);
  }
  if (cmd.q10Select?.option !== "high") throw new Error("Q10: q10Select.option manquant");

  const routeCmd = resolveCommand(
    { entity_id: expected[2], service: "select_option", data: { option: "fine" } },
    {
      get: (id) => states.get(id) || discovery.q10States.get(id) || null,
      allowed: discovery.allowed,
      areasOf: () => [],
    },
  );
  if (routeCmd.data?.command !== "COMMON" || routeCmd.data?.params?.["78"] !== 2) {
    throw new Error(`Q10 parcours incorrect: ${JSON.stringify(routeCmd.data)}`);
  }

  // Robot V1 (pas de signature Q10) sans selects → pas de pont.
  const v1 = discover(
    new Map([
      [
        "vacuum.s8",
        {
          entity_id: "vacuum.s8",
          state: "docked",
          attributes: {
            friendly_name: "S8",
            fan_speed_list: ["quiet", "balanced", "turbo", "max"],
            supported_features: 20476,
          },
        },
      ],
    ]),
  );
  const vacV1 = v1.devices.find((d) => d.primary?.domain === "vacuum");
  if (vacV1?.roles?.mopBridge) throw new Error("V1 ne doit pas avoir de pont Q10");

  console.log("[check] pont Q10 OK (eau/cycles/parcours via send_command)");
}

async function checkOvenControl() {
  const { discover } = await import("../lib/devices.js");
  const { resolveCommand } = await import("../lib/commands.js");

  const states = new Map([
    ["binary_sensor.oven_status", { entity_id: "binary_sensor.oven_status", state: "off", attributes: { friendly_name: "Four", device_class: "power" } }],
    ["binary_sensor.oven_remote_control", { entity_id: "binary_sensor.oven_remote_control", state: "on", attributes: { friendly_name: "Remote", device_class: "connectivity" } }],
    ["sensor.oven_program_name", { entity_id: "sensor.oven_program_name", state: "tailor_bake", attributes: { friendly_name: "Program" } }],
    ["sensor.oven_temperature", { entity_id: "sensor.oven_temperature", state: "0", attributes: { unit_of_measurement: "°C" } }],
    ["sensor.oven_selected_temperature", { entity_id: "sensor.oven_selected_temperature", state: "0", attributes: { unit_of_measurement: "°C" } }],
  ]);
  const deviceId = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
  const discovery = discover(states, {
    registry: {
      areaNames: new Map([["cuisine", "Cuisine"]]),
      deviceInfo: new Map([[deviceId, { area: "cuisine", name: "Four" }]]),
      entityInfo: new Map(
        [...states.keys()].map((id) => [id, { device: deviceId, area: "cuisine", category: null, hidden: false, disabled: false, name: null }]),
      ),
    },
  });
  if (!discovery.allowed.has("binary_sensor.oven_status")) throw new Error("four absent de allowed");
  const oven = discovery.devices.find((d) => d.kind === "oven");
  if (!oven) throw new Error("appareil four introuvable");

  const ctx = {
    get: (id) => states.get(id) || null,
    allowed: discovery.allowed,
    areasOf: () => [],
    ovenDeviceId: deviceId,
  };
  const denied = resolveCommand({ entity_id: "binary_sensor.oven_status", service: "start", data: { temperature: 180, program: "10" } }, ctx);
  if (denied.status !== 428) throw new Error(`confirmation four attendue, reçu ${JSON.stringify(denied)}`);

  const start = resolveCommand(
    { entity_id: "binary_sensor.oven_status", service: "start", confirm: true, data: { temperature: 180, program: "10", duration: 45, preheat: true } },
    ctx,
  );
  if (start.error) throw new Error(`démarrage four refusé: ${start.error}`);
  if (start.domain !== "hon" || start.service !== "turn_on_oven") throw new Error(`hon.turn_on_oven attendu, reçu ${start.domain}.${start.service}`);
  if (start.data?.device !== deviceId || start.data?.temperature !== 180 || start.data?.program !== "10" || start.data?.duration !== 45 || start.data?.preheat !== true) {
    throw new Error(`payload four incorrect: ${JSON.stringify(start.data)}`);
  }

  const stop = resolveCommand({ entity_id: "binary_sensor.oven_status", service: "stop", confirm: true }, ctx);
  if (stop.error) throw new Error(`arrêt four refusé: ${stop.error}`);
  if (stop.domain !== "hon" || stop.service !== "turn_off" || stop.data?.device !== deviceId) {
    throw new Error(`hon.turn_off attendu, reçu ${JSON.stringify(stop)}`);
  }

  states.set("binary_sensor.oven_remote_control", { ...states.get("binary_sensor.oven_remote_control"), state: "off" });
  const remoteOff = resolveCommand(
    { entity_id: "binary_sensor.oven_status", service: "start", confirm: true, data: { temperature: 180, program: "10" } },
    ctx,
  );
  if (remoteOff.status !== 409) throw new Error("refus attendu si commande à distance off");

  console.log("[check] four Haier OK (hon.turn_on_oven / turn_off)");
}

async function checkCarteLayout() {
  const { layoutRooms } = await import("../public/carte.js");
  const rooms = layoutRooms([
    { id: "salon", name: "Salon", devices: [] },
    { id: "cuisine", name: "Cuisine", devices: [] },
    { id: "chambre", name: "Chambre", devices: [] },
    { id: "escalier", name: "Escalier", devices: [] },
    { id: "atelier", name: "Atelier", devices: [] },
  ]);
  if (rooms.length !== 5) throw new Error(`carte: 5 pièces attendues, reçu ${rooms.length}`);
  const ids = new Set(rooms.map((r) => r.id));
  if (ids.size !== 5) throw new Error("carte: pièces dupliquées");
  for (const room of rooms) {
    if (![room.x, room.y, room.w, room.d].every((n) => Number.isFinite(n) && n > 0 || n === 0)) {
      throw new Error(`carte: géométrie invalide pour ${room.id}`);
    }
    if (room.w <= 0 || room.d <= 0) throw new Error(`carte: taille nulle pour ${room.id}`);
  }
  for (let i = 0; i < rooms.length; i += 1) {
    for (let j = i + 1; j < rooms.length; j += 1) {
      const a = rooms[i];
      const b = rooms[j];
      const gap = 0.001;
      const hit = a.x < b.x + b.w - gap && a.x + a.w > b.x + gap && a.y < b.y + b.d - gap && a.y + a.d > b.y + gap;
      if (hit) throw new Error(`carte: chevauchement ${a.id} / ${b.id}`);
    }
  }
  console.log("[check] carte OK (plan des pièces sans chevauchement)");
}

try {
  await checkSyntax();
  await checkVacuumAccessories();
  await checkQ10MopBridge();
  await checkOvenControl();
  await checkCarteLayout();
  await smokeServer();
  console.log("[check] OK");
} catch (err) {
  console.error(`[check] ÉCHEC\n${err.message || err}`);
  process.exit(1);
}
