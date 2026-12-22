import { CLIMATE_ID, LUNE_ID, PHASE_ID, PRESET_ID, SCRIPT_ID, SOLEIL_ID } from "./catalog.js";
import { resolveCommand } from "./commands.js";
import { discover } from "./devices.js";
import { HaClient, fetchImage } from "./ha.js";
import { excludeMatcher } from "./options.js";
import { SAMPLE_AREAS, SAMPLE_VACUUM_AREAS, demoMap, illustrativeSeries, loadSampleEntities, sampleConfig } from "./sample.js";
import { hasHaToken } from "./target.js";
import { buildView } from "./view.js";

const KEY = Symbol.for("maison.hub.v2");
const EMIT_EVERY = 250;

function blankLive(status, error) {
  return {
    source: "home-assistant",
    demo: false,
    ready: false,
    status,
    error,
    exportedAt: null,
    asOf: new Date().toISOString(),
    config: { location: "Maison", timeZone: "Europe/Paris", version: null },
    heating: null,
    series: [],
    seriesIllustrative: false,
    media: [],
    oven: null,
    vacuum: null,
    light: null,
    sun: null,
    rooms: [],
    categories: [],
    devices: [],
  };
}

/** Effet d'une commande sur l'export d'exemple, pour que l'interface réagisse sans Home Assistant. */
export function applyDemo(states, cmd) {
  if (cmd.entity_id === SCRIPT_ID) {
    const phase = states.get(PHASE_ID)?.state;
    const target = states.get(/^soleil$/i.test(phase || "") ? SOLEIL_ID : LUNE_ID);
    const climate = states.get(CLIMATE_ID);
    const value = Number(target?.state);
    if (climate && Number.isFinite(value)) states.set(CLIMATE_ID, { ...climate, attributes: { ...climate.attributes, temperature: value } });
    const preset = states.get(PRESET_ID);
    if (preset) states.set(PRESET_ID, { ...preset, state: "Auto" });
    return;
  }
  const old = states.get(cmd.entity_id);
  if (!old) return;
  const entity = { ...old, attributes: { ...old.attributes } };
  const a = entity.attributes;
  const d = cmd.data;
  const flip = (on) => {
    entity.state = on ? "on" : "off";
  };
  switch (`${cmd.domain}.${cmd.service}`) {
    case "light.turn_on":
      flip(true);
      if (d.brightness_pct) a.brightness = Math.round((d.brightness_pct / 100) * 255);
      if (d.color_temp_kelvin) Object.assign(a, { color_temp_kelvin: d.color_temp_kelvin, color_mode: "color_temp", hs_color: undefined });
      if (d.hs_color) Object.assign(a, { hs_color: d.hs_color, color_mode: "hs" });
      break;
    case "light.turn_off":
    case "switch.turn_off":
    case "input_boolean.turn_off":
    case "fan.turn_off":
      flip(false);
      break;
    case "switch.turn_on":
    case "input_boolean.turn_on":
    case "fan.turn_on":
      flip(true);
      break;
    case "light.toggle":
    case "switch.toggle":
    case "input_boolean.toggle":
    case "fan.toggle":
      flip(entity.state !== "on");
      break;
    case "fan.set_percentage":
      a.percentage = d.percentage;
      flip(d.percentage > 0);
      break;
    case "climate.set_temperature":
      a.temperature = d.temperature;
      if (states.get(PRESET_ID)) states.set(PRESET_ID, { ...states.get(PRESET_ID), state: "Manual" });
      break;
    case "climate.set_hvac_mode":
      entity.state = d.hvac_mode;
      break;
    case "media_player.turn_on":
      entity.state = "on";
      break;
    case "media_player.turn_off":
      entity.state = "off";
      break;
    case "media_player.volume_set":
      a.volume_level = d.volume_level;
      break;
    case "media_player.volume_mute":
      a.is_volume_muted = d.is_volume_muted;
      break;
    case "media_player.select_source":
      a.source = d.source;
      break;
    case "media_player.media_play_pause":
      entity.state = entity.state === "playing" ? "paused" : "playing";
      break;
    case "vacuum.start":
    case "vacuum.clean_area":
      entity.state = "cleaning";
      break;
    case "vacuum.pause":
      entity.state = "paused";
      break;
    case "vacuum.stop":
      entity.state = "idle";
      break;
    case "vacuum.return_to_base":
      entity.state = "returning";
      break;
    case "vacuum.set_fan_speed":
      a.fan_speed = d.fan_speed;
      break;
    case "cover.open_cover":
      entity.state = "open";
      a.current_position = 100;
      break;
    case "cover.close_cover":
      entity.state = "closed";
      a.current_position = 0;
      break;
    case "cover.set_cover_position":
      a.current_position = d.position;
      entity.state = d.position > 0 ? "open" : "closed";
      break;
    case "select.select_option":
    case "input_select.select_option":
      entity.state = d.option;
      break;
    case "number.set_value":
    case "input_number.set_value":
      entity.state = String(d.value);
      break;
    case "hon.turn_on_oven":
      flip(true);
      {
        const temp = states.get("sensor.oven_selected_temperature");
        if (temp && d.temperature != null) {
          states.set("sensor.oven_selected_temperature", { ...temp, state: String(d.temperature) });
        }
      }
      break;
    case "hon.turn_off":
      flip(false);
      break;
    default:
      return;
  }
  states.set(cmd.entity_id, entity);
}

function createHub() {
  const demo = !hasHaToken();
  const exclude = excludeMatcher();
  const sampleStates = demo ? loadSampleEntities() : null;
  const sampleCfg = sampleConfig();
  const seriesDemo = demo ? illustrativeSeries() : null;
  let liveStates = null;
  let liveConfig = null;
  let registry = null;
  let vacuumAreas = demo ? SAMPLE_VACUUM_AREAS : null;
  const pictures = new Map();
  /** Derniers choix Q10 (HA ne remonte pas l'état des DP eau/cycles/parcours). */
  const q10Prefs = new Map();
  let series = [];
  let status = demo ? "demo" : "connecting";
  let error = null;
  let version = 0;
  let cache = null;
  const listeners = new Set();
  let client = null;
  let emitTimer = null;
  let lastEmit = 0;
  let lastKey = "";

  function compute() {
    if (cache && cache.version === version) return cache;
    const states = demo ? sampleStates : liveStates;
    if (!states) {
      cache = { version, view: blankLive(status, error), discovery: null };
      return cache;
    }
    const discovery = discover(states, {
      registry,
      exclude,
      vacuumAreas,
      areaNames: demo ? SAMPLE_AREAS : null,
      q10Prefs,
    });
    if (demo && discovery.rooms.length === 0) {
      discovery.rooms = [...SAMPLE_AREAS.entries()].map(([id, name]) => ({ id, name, devices: [] }));
    }
    const view = demo
      ? buildView(states, sampleCfg, { demo: true, series: seriesDemo, seriesIllustrative: true, status: "demo", ready: true, discovery })
      : buildView(states, liveConfig, { demo: false, series, seriesIllustrative: false, status, error, ready: true, discovery });
    cache = { version, view, discovery };
    return cache;
  }

  function changed() {
    version += 1;
    emit();
  }

  function emit() {
    if (emitTimer) return;
    const wait = Math.max(40, EMIT_EVERY - (Date.now() - lastEmit));
    emitTimer = setTimeout(() => {
      emitTimer = null;
      lastEmit = Date.now();
      const view = compute().view;
      const key = JSON.stringify({ ...view, asOf: 0 });
      if (key === lastKey) return;
      lastKey = key;
      for (const listener of listeners) {
        try {
          listener(view);
        } catch {
          /* l'abonné a fermé */
        }
      }
    }, wait);
  }

  function ensure() {
    if (demo || client) return;
    client = new HaClient({
      onStates(states, config) {
        liveStates = states;
        if (config) liveConfig = config;
        if (!client?.fatal) {
          status = "live";
          error = null;
        }
        changed();
      },
      onSeries(points) {
        series = points;
        changed();
      },
      onStatus(next, message) {
        status = next;
        error = message || null;
        changed();
      },
      onRegistry(next) {
        registry = next;
        changed();
      },
      onVacuumAreas(next) {
        vacuumAreas = next;
        changed();
      },
    });
    client.start();
  }

  return {
    view: () => compute().view,
    /** Carte du robot : seulement les images rattachées à un appareil affiché. */
    async image(id) {
      const { discovery } = compute();
      if (!discovery?.images?.has(id)) return null;
      if (demo) return { type: "image/svg+xml", body: demoMap() };
      const version = liveStates?.get(id)?.state || "";
      const cached = pictures.get(id);
      if (cached && cached.version === version && Date.now() - cached.at < 15_000) return cached.image;
      const image = await fetchImage(id);
      pictures.set(id, { version, at: Date.now(), image });
      return image;
    },
    async snapshot() {
      if (!demo) {
        ensure();
        await client.ready(8000);
      }
      return compute().view;
    },
    subscribe(listener) {
      if (!demo) ensure();
      listeners.add(listener);
      listener(compute().view);
      return () => listeners.delete(listener);
    },
    async command(body) {
      const { discovery } = compute();
      const states = demo ? sampleStates : liveStates;
      if (!discovery || !states) return { error: "Home Assistant n'est pas encore connecté.", status: 503 };
      const ovenDeviceId = demo
        ? "demo-oven"
        : registry?.entityInfo?.get("binary_sensor.oven_status")?.device || null;
      const resolved = resolveCommand(body, {
        get: (id) => states.get(id) || discovery.q10States?.get(id) || null,
        allowed: discovery.allowed,
        areasOf: (id) => vacuumAreas?.get(id) || [],
        ovenDeviceId,
      });
      if (resolved.error) return resolved;
      if (resolved.q10Select) {
        q10Prefs.set(resolved.q10Select.entity_id, resolved.q10Select.option);
      }
      if (demo) {
        if (resolved.q10Select) {
          /* prefs already updated — synthetic selects recompute from q10Prefs */
        } else {
          applyDemo(sampleStates, resolved);
        }
        changed();
        return { ok: true, demo: true, view: compute().view };
      }
      ensure();
      await client.callService(resolved.domain, resolved.service, resolved.data);
      // Relire tout de suite : Roborock met parfois à jour l'état avec un léger délai.
      await client.refresh().catch(() => {});
      await new Promise((r) => setTimeout(r, 400));
      await client.refresh().catch(() => {});
      changed();
      return { ok: true, demo: false, view: compute().view };
    },
  };
}

export function hub() {
  if (!globalThis[KEY]) globalThis[KEY] = createHub();
  return globalThis[KEY];
}
