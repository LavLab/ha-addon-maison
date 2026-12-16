/** Entités affichées. Le reste de l'export (sauvegardes, téléphones, diagnostics) reste masqué. */
export const CLIMATE_ID = "climate.tze204_zxkwaztm_ts0601";
export const ACTION_ID = "sensor.tze204_zxkwaztm_ts0601_action_cvc";
export const FROST_ID = "switch.tze204_zxkwaztm_ts0601_hors_gel";
export const THERMO_LOCK_ID = "switch.tze204_zxkwaztm_ts0601_securite_enfant";
export const PRESET_ID = "select.tze204_zxkwaztm_ts0601_mode_preregle";
export const SOLEIL_ID = "input_number.temperature_soleil";
export const LUNE_ID = "input_number.temperature_lune";
export const PHASE_ID = "sensor.plage_chauffage";
export const WORKDAY_ID = "binary_sensor.workday_sensor_fr";
export const PLANNING_ID = "automation.chauffage_planning_thermostat";
export const TV_SALON_ID = "media_player.tv_salon_tu43cu7105kxxc";
export const TV_CHAMBRE_ID = "media_player.tv_chambre_ue43tu7125kxxc";
export const LIGHT_ID = "light.lsc_smart_gls_a60";
export const VACUUM_ID = "vacuum.robotord";
export const VACUUM_STATUS_ID = "sensor.robotord_etat";
export const VACUUM_BATTERY_ID = "sensor.robotord_batterie";
export const VACUUM_DURATION_ID = "sensor.robotord_duree_de_nettoyage";
export const VACUUM_AREA_ID = "sensor.robotord_surface_de_nettoyage";
export const VACUUM_PROGRESS_ID = "sensor.robotord_progression_du_nettoyage";
export const VACUUM_MODE_ID = "select.robotord_mode_de_nettoyage";
export const VACUUM_DND_ID = "switch.robotord_ne_pas_deranger";
export const VACUUM_RUNS_ID = "sensor.robotord_nombre_total_de_nettoyages";
export const OVEN_POWER_ID = "binary_sensor.oven_status";
export const OVEN_LOCK_ID = "binary_sensor.oven_child_lock";
export const OVEN_REMOTE_ID = "binary_sensor.oven_remote_control";
export const OVEN_PREHEAT_ID = "binary_sensor.oven_preheating";
export const OVEN_STEAM_ID = "binary_sensor.oven_steam";
export const OVEN_PROGRAM_ID = "sensor.oven_program_name";
export const OVEN_TEMP_ID = "sensor.oven_temperature";
export const OVEN_TARGET_ID = "sensor.oven_selected_temperature";
export const OVEN_END_ID = "sensor.oven_end_time";
export const OVEN_REMAINING_ID = "sensor.oven_remaining_time";
export const OVEN_START_ID = "sensor.oven_start_time";
export const OVEN_DURATION_ID = "sensor.oven_program_duration";
export const OVEN_DELAY_ID = "sensor.oven_delay_time";
export const SUN_RISING_ID = "sensor.sun_next_rising";
export const SUN_SETTING_ID = "sensor.sun_next_setting";

export const SCRIPT_SERVICE = "chauffage_reset_planning";
export const SCRIPT_ID = `script.${SCRIPT_SERVICE}`;

export const TRACKED = [
  CLIMATE_ID,
  ACTION_ID,
  FROST_ID,
  THERMO_LOCK_ID,
  PRESET_ID,
  SOLEIL_ID,
  LUNE_ID,
  PHASE_ID,
  WORKDAY_ID,
  PLANNING_ID,
  TV_SALON_ID,
  TV_CHAMBRE_ID,
  LIGHT_ID,
  VACUUM_ID,
  VACUUM_STATUS_ID,
  VACUUM_BATTERY_ID,
  VACUUM_DURATION_ID,
  VACUUM_AREA_ID,
  VACUUM_PROGRESS_ID,
  VACUUM_MODE_ID,
  VACUUM_DND_ID,
  VACUUM_RUNS_ID,
  OVEN_POWER_ID,
  OVEN_LOCK_ID,
  OVEN_REMOTE_ID,
  OVEN_PREHEAT_ID,
  OVEN_STEAM_ID,
  OVEN_PROGRAM_ID,
  OVEN_TEMP_ID,
  OVEN_TARGET_ID,
  OVEN_END_ID,
  OVEN_REMAINING_ID,
  OVEN_START_ID,
  OVEN_DURATION_ID,
  OVEN_DELAY_ID,
  SUN_RISING_ID,
  SUN_SETTING_ID,
];

const HARD_MIN = 5;
const HARD_MAX = 35;

/** Bornes envoyées au thermostat : jamais en dehors de 5–35 °C, pas d'au plus 1 °C. */
export function thermostatLimits(min, max, step) {
  let safeStep = Number(step);
  if (!(safeStep > 0 && safeStep <= 1)) safeStep = 0.5;
  let safeMin = min == null || min === "" ? Number.NaN : Number(min);
  let safeMax = max == null || max === "" ? Number.NaN : Number(max);
  if (!Number.isFinite(safeMin)) safeMin = HARD_MIN;
  if (!Number.isFinite(safeMax)) safeMax = HARD_MAX;
  safeMin = Math.min(Math.max(safeMin, HARD_MIN), HARD_MAX);
  safeMax = Math.min(Math.max(safeMax, HARD_MIN), HARD_MAX);
  if (safeMax < safeMin) {
    safeMin = HARD_MIN;
    safeMax = HARD_MAX;
  }
  return { min: safeMin, max: safeMax, step: safeStep };
}
