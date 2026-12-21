import {
  ACTION_ID,
  CLIMATE_ID,
  FROST_ID,
  LIGHT_ID,
  LUNE_ID,
  OVEN_DELAY_ID,
  OVEN_DURATION_ID,
  OVEN_END_ID,
  OVEN_START_ID,
  OVEN_LOCK_ID,
  OVEN_POWER_ID,
  OVEN_PREHEAT_ID,
  OVEN_PROGRAM_ID,
  OVEN_REMAINING_ID,
  OVEN_REMOTE_ID,
  OVEN_STEAM_ID,
  OVEN_TARGET_ID,
  OVEN_TEMP_ID,
  PHASE_ID,
  PLANNING_ID,
  PRESET_ID,
  SOLEIL_ID,
  SUN_RISING_ID,
  SUN_SETTING_ID,
  THERMO_LOCK_ID,
  TV_CHAMBRE_ID,
  TV_SALON_ID,
  VACUUM_AREA_ID,
  VACUUM_BATTERY_ID,
  VACUUM_DND_ID,
  VACUUM_DURATION_ID,
  VACUUM_ID,
  VACUUM_MODE_ID,
  VACUUM_PROGRESS_ID,
  VACUUM_RUNS_ID,
  VACUUM_STATUS_ID,
  WORKDAY_ID,
  thermostatLimits,
} from "./catalog.js";
import { labels } from "./labels.js";
import { EXPORTED_AT, ILLUSTRATIVE_AMBIENT } from "./sample.js";
import {
  attrNum,
  cleanText,
  durationMinutes,
  isoStamp,
  isOn,
  numState,
  presence,
  roundTo,
  stateOf,
} from "./text.js";

const MEDIA_WITH_TITLE = new Set(["on", "playing", "paused", "idle"]);

function phaseOf(entity) {
  const value = entity?.state;
  if (typeof value !== "string") return null;
  if (/^soleil$/i.test(value)) return "Soleil";
  if (/^lune$/i.test(value)) return "Lune";
  return null;
}

function flag(entity) {
  const where = presence(entity);
  if (where !== "ok") return null;
  return isOn(entity);
}

function mediaCard(entity, room) {
  const state = stateOf(entity);
  const live = MEDIA_WITH_TITLE.has(state);
  return {
    room,
    state,
    stateLabel: labels.media(state),
    title: live ? cleanText(entity?.attributes?.media_title) : null,
    artist: live ? cleanText(entity?.attributes?.media_artist) : null,
    source: live ? cleanText(entity?.attributes?.source || entity?.attributes?.app_name) : null,
  };
}

function publicConfig(config) {
  const timeZone = typeof config?.time_zone === "string" ? config.time_zone : "Europe/Paris";
  let safeZone = "Europe/Paris";
  try {
    Intl.DateTimeFormat("fr-FR", { timeZone });
    if (timeZone.length <= 64) safeZone = timeZone;
  } catch {
    safeZone = "Europe/Paris";
  }
  return {
    location: cleanText(config?.location_name) || "Maison",
    timeZone: safeZone,
    version: cleanText(config?.version),
  };
}

/**
 * Modèle affiché. Ne reprend jamais les attributs bruts : une image ou un jeton
 * qui traînerait dans Home Assistant ne part pas vers le navigateur.
 */
export function buildView(states, config, options = {}) {
  const get = (id) => {
    if (!states) return null;
    if (typeof states.get === "function") return states.get(id) || null;
    return states[id] || null;
  };
  const overrides = options.overrides || {};
  const demo = Boolean(options.demo);
  const discovery = options.discovery || null;
  const climate = get(CLIMATE_ID);
  const phase = phaseOf(get(PHASE_ID));
  const soleil = roundTo(numState(get(SOLEIL_ID)), 1);
  const lune = roundTo(numState(get(LUNE_ID)), 1);

  let ambient = attrNum(climate, "current_temperature");
  let ambientIllustrative = false;
  if (ambient == null && demo) {
    ambient = ILLUSTRATIVE_AMBIENT;
    ambientIllustrative = true;
  }

  let setpoint = attrNum(climate, "temperature");
  let setpointAssumed = false;
  if (setpoint == null && demo) {
    setpoint = phase === "Soleil" ? soleil : phase === "Lune" ? lune : null;
    setpointAssumed = setpoint != null;
  }
  if (overrides.setpoint != null && Number.isFinite(overrides.setpoint)) {
    setpoint = overrides.setpoint;
    setpointAssumed = false;
  }

  const limits = thermostatLimits(
    attrNum(climate, "min_temp"),
    attrNum(climate, "max_temp"),
    attrNum(climate, "target_temp_step"),
  );

  const actionEntity = get(ACTION_ID);
  let action = presence(actionEntity) === "ok" ? stateOf(actionEntity) : null;
  if (!action) {
    const fromClimate = climate?.attributes?.hvac_action;
    if (typeof fromClimate === "string" && fromClimate) action = fromClimate;
  }

  const presetRaw = presence(get(PRESET_ID)) === "ok" ? stateOf(get(PRESET_ID)) : null;
  const presetLabel = overrides.presetLabel || (presetRaw ? labels.preset(presetRaw) : null);

  const mode = stateOf(climate);
  const lightState = overrides.light || stateOf(get(LIGHT_ID));

  const ovenPower = get(OVEN_POWER_ID);
  const ovenOn = flag(ovenPower);
  const programRaw = presence(get(OVEN_PROGRAM_ID)) === "ok" ? stateOf(get(OVEN_PROGRAM_ID)) : null;

  const vacuumState = stateOf(get(VACUUM_ID));
  const statusRaw = presence(get(VACUUM_STATUS_ID)) === "ok" ? stateOf(get(VACUUM_STATUS_ID)) : null;
  const showProgress = vacuumState === "cleaning" || vacuumState === "paused" || vacuumState === "returning";

  return {
    source: demo ? "sample" : "home-assistant",
    demo,
    ready: options.ready !== false,
    status: options.status || (demo ? "demo" : "live"),
    error: options.error || null,
    exportedAt: demo ? EXPORTED_AT : null,
    asOf: demo ? EXPORTED_AT : new Date().toISOString(),
    config: publicConfig(config),
    heating: {
      ambient: roundTo(ambient, 1),
      ambientIllustrative,
      setpoint: roundTo(setpoint, 1),
      setpointAssumed,
      min: limits.min,
      max: limits.max,
      step: limits.step,
      mode,
      modeLabel: labels.hvacMode(mode),
      action,
      actionLabel: action ? labels.hvacAction(action) : "—",
      phase,
      soleil,
      lune,
      workday: flag(get(WORKDAY_ID)),
      planning: flag(get(PLANNING_ID)),
      frost: flag(get(FROST_ID)) === true,
      childLock: flag(get(THERMO_LOCK_ID)) === true,
      preset: presetRaw,
      presetLabel,
      ids: discovery?.heatingIds || { climate: null, planning: null, soleil: null, lune: null },
    },
    series: Array.isArray(options.series) ? options.series.slice(0, 48) : [],
    seriesIllustrative: Boolean(options.seriesIllustrative),
    media: [
      mediaCard(get(TV_SALON_ID), "Salon"),
      mediaCard(get(TV_CHAMBRE_ID), "Chambre"),
    ],
    oven: {
      presence: presence(ovenPower),
      on: ovenOn,
      temperature: roundTo(numState(get(OVEN_TEMP_ID)), 1),
      target: roundTo(numState(get(OVEN_TARGET_ID)), 1),
      program: programRaw,
      programLabel: programRaw ? labels.program(programRaw) : null,
      remainingMin: roundTo(durationMinutes(get(OVEN_REMAINING_ID)), 1),
      end: isoStamp(get(OVEN_END_ID)),
      start: isoStamp(get(OVEN_START_ID)),
      durationMin: roundTo(durationMinutes(get(OVEN_DURATION_ID)), 1),
      delayMin: roundTo(durationMinutes(get(OVEN_DELAY_ID)), 1),
      childLock: flag(get(OVEN_LOCK_ID)) === true,
      preheating: flag(get(OVEN_PREHEAT_ID)) === true,
      steam: flag(get(OVEN_STEAM_ID)) === true,
      remote: flag(get(OVEN_REMOTE_ID)),
      powerId: ovenPower ? OVEN_POWER_ID : null,
      canControl: Boolean(ovenPower && discovery?.allowed?.has(OVEN_POWER_ID)),
    },
    vacuum: {
      state: vacuumState,
      stateLabel: labels.vacuum(vacuumState),
      status: statusRaw,
      statusLabel: statusRaw ? labels.vacuumStatus(statusRaw) : null,
      battery: roundTo(numState(get(VACUUM_BATTERY_ID)), 0),
      area: roundTo(numState(get(VACUUM_AREA_ID)), 1),
      durationMin: roundTo(durationMinutes(get(VACUUM_DURATION_ID)), 2),
      progress: showProgress ? roundTo(numState(get(VACUUM_PROGRESS_ID)), 0) : null,
      mode: presence(get(VACUUM_MODE_ID)) === "ok" ? stateOf(get(VACUUM_MODE_ID)) : null,
      modeLabel: presence(get(VACUUM_MODE_ID)) === "ok" ? labels.vacuumMode(stateOf(get(VACUUM_MODE_ID))) : null,
      dnd: flag(get(VACUUM_DND_ID)) === true,
      totalRuns: roundTo(numState(get(VACUUM_RUNS_ID)), 0),
    },
    light: {
      state: lightState,
      stateLabel: labels.light(lightState),
    },
    sun: {
      rising: isoStamp(get(SUN_RISING_ID)),
      setting: isoStamp(get(SUN_SETTING_ID)),
    },
    rooms: discovery?.rooms || [],
    categories: discovery?.categories || [],
    devices: discovery?.devices || [],
    roomsFromAreas: Boolean(discovery?.usesAreas),
  };
}
