const HVAC_MODE = {
  heat: "Chauffage",
  off: "Arrêt",
  auto: "Auto",
  cool: "Climatisation",
  dry: "Déshumidification",
  fan_only: "Ventilation",
  heat_cool: "Auto",
};

const HVAC_ACTION = {
  heating: "En chauffe",
  idle: "Au repos",
  off: "Arrêté",
  preheating: "Préchauffage",
  cooling: "Climatisation",
  drying: "Déshumidification",
  fan: "Ventilation",
  defrosting: "Dégivrage",
};

const PRESET = {
  manual: "Manuel",
  auto: "Auto",
  temporary: "Temporaire",
  away: "Absence",
  home: "Présent",
  comfort: "Confort",
  eco: "Éco",
  boost: "Boost",
  none: "Aucun",
};

const MEDIA = {
  off: "Éteinte",
  on: "Allumée",
  playing: "En lecture",
  paused: "En pause",
  idle: "Au repos",
  standby: "En veille",
  unavailable: "Indisponible",
  unknown: "Inconnu",
  buffer: "Chargement",
};

const LIGHT = {
  on: "Allumée",
  off: "Éteinte",
  unavailable: "Indisponible",
  unknown: "Inconnu",
};

const VACUUM = {
  cleaning: "En nettoyage",
  docked: "À la base",
  charging: "En charge",
  idle: "Au repos",
  paused: "En pause",
  returning: "Retour à la base",
  error: "Erreur",
  unavailable: "Indisponible",
  unknown: "Inconnu",
};

const VACUUM_STATUS = {
  charging: "En charge",
  cleaning: "En nettoyage",
  paused: "En pause",
  docked: "À la base",
  idle: "Au repos",
  returning: "Retour à la base",
  error: "Erreur",
  sleeping: "En veille",
  washing: "Lavage de la serpillière",
  drying: "Séchage",
};

const VACUUM_MODE = {
  vac_and_mop: "Aspirateur + serpillière",
  vacuum_and_mop: "Aspirateur + serpillière",
  mop_after_vacuum: "Aspirateur puis serpillière",
  vac: "Aspirateur",
  vacuum: "Aspirateur",
  mop: "Serpillière",
  smart: "Intelligent",
  smart_mode: "Intelligent",
  custom: "Personnalisé",
  customized: "Personnalisé",
  quiet: "Silencieux",
  silent: "Silencieux",
  gentle: "Doux",
  balanced: "Équilibré",
  standard: "Standard",
  strong: "Fort",
  turbo: "Turbo",
  max: "Max",
  max_plus: "Max+",
  off: "Arrêt",
  low: "Faible",
  medium: "Moyen",
  moderate: "Moyen",
  high: "Fort",
  intense: "Intense",
  deep: "Profond",
  deep_plus: "Profond+",
  fast: "Rapide",
  mild: "Faible",
  slight: "Léger",
  min: "Min",
  extreme: "Max",
  once: "Une fois",
  twice: "Deux fois",
  "1": "×1",
  "2": "×2",
};

/** Débit d'eau serpillière — libellés comme dans l'app Roborock. */
const WATER_FLOW = {
  off: "Arrêt",
  min: "Min",
  slight: "Léger",
  mild: "Faible",
  low: "Faible",
  medium: "Moyen",
  moderate: "Moyen",
  standard: "Moyen",
  high: "Élevé",
  intense: "Élevé",
  max: "Max",
  extreme: "Max",
  custom: "Personnalisé",
  custom_water_flow: "Personnalisé",
  // Valeurs déjà traduites par HA (état = libellé).
  "arrêt": "Arrêt",
  arret: "Arrêt",
  faible: "Faible",
  "léger": "Léger",
  leger: "Léger",
  moyen: "Moyen",
  "élevé": "Élevé",
  eleve: "Élevé",
  "personnalisé": "Personnalisé",
  personnalise: "Personnalisé",
};

/** Parcours de nettoyage (mop mode / route) — libellés app Roborock. */
const MOP_ROUTE = {
  fast: "Rapide",
  standard: "Équilibré",
  deep: "Profond",
  deep_plus: "Profond+",
  custom: "Personnalisé",
  smart_mode: "Intelligent",
  // Q10 (YXCleanLine)
  daily: "Équilibré",
  fine: "Profond",
  rapide: "Rapide",
  "équilibré": "Équilibré",
  equilibre: "Équilibré",
  profond: "Profond",
  "profond+": "Profond+",
  "personnalisé": "Personnalisé",
  personnalise: "Personnalisé",
  intelligent: "Intelligent",
};

/** Cycles ×1 / ×2. */
const CLEAN_CYCLES = {
  "1": "×1",
  "2": "×2",
  "3": "×3",
  once: "×1",
  twice: "×2",
  three_times: "×3",
  one: "×1",
  two: "×2",
};

const OVEN_PROGRAM = {
  conventional: "Conventionnel",
  bottom: "Sole",
  fan: "Chaleur tournante",
  "fan grill": "Gril ventilé",
  grill: "Gril",
  turbo: "Turbo",
  pizza: "Pizza",
  defrost: "Décongélation",
  eco: "Éco",
  steam: "Vapeur",
  multi: "Multi-cuisson",
  bake: "Cuisson",
  roast: "Rôtissage",
  warm: "Maintien au chaud",
  air_fry: "Friteuse",
  tailor_bake: "Taylor Bake",
};

const SWITCH = { on: "Allumé", off: "Éteint" };
const SETTING = { on: "Activé", off: "Désactivé" };
const FAN = { on: "En marche", off: "Arrêté" };
const SCRIPT = { on: "En cours", off: "Prêt" };
const COVER = { open: "Ouvert", closed: "Fermé", opening: "Ouverture…", closing: "Fermeture…" };
const COMMON = { unavailable: "Indisponible", unknown: "—" };

const BINARY = {
  door: ["Ouverte", "Fermée"],
  window: ["Ouverte", "Fermée"],
  opening: ["Ouvert", "Fermé"],
  garage_door: ["Ouverte", "Fermée"],
  motion: ["Mouvement", "Calme"],
  occupancy: ["Occupé", "Libre"],
  presence: ["Présent", "Absent"],
  connectivity: ["Connecté", "Déconnecté"],
  power: ["En marche", "Arrêté"],
  running: ["En marche", "Arrêté"],
  heat: ["Oui", "Non"],
  battery: ["Faible", "Normale"],
  moisture: ["Humide", "Sec"],
  smoke: ["Fumée !", "Normal"],
  problem: ["Problème", "OK"],
  lock: ["Activée", "Désactivée"],
  plug: ["Branché", "Débranché"],
};

const ENUM_FR = { ...HVAC_ACTION, ...VACUUM_STATUS, ...OVEN_PROGRAM, ...VACUUM_MODE };

const OPTION = { ...PRESET, ...VACUUM_MODE, "mon fri": "Lundi → vendredi", "mon sat": "Lundi → samedi", "mon sun": "Tous les jours" };

/** Noms anglais fréquents des entités (intégrations non traduites). */
const WORDS = {
  status: "État",
  state: "État",
  temperature: "Température",
  "selected temperature": "Température choisie",
  "child lock": "Sécurité enfant",
  "remote control": "Commande à distance",
  preheating: "Préchauffage",
  steam: "Vapeur",
  "program name": "Programme",
  program: "Programme",
  mode: "Mode",
  "start time": "Début",
  "end time": "Fin",
  "remaining time": "Temps restant",
  "program duration": "Durée du programme",
  "delay time": "Départ différé",
  error: "Erreur",
  "temperature delta": "Écart de température",
  battery: "Batterie",
  "battery level": "Batterie",
  volume: "Volume",
  power: "Puissance",
  energy: "Énergie",
  humidity: "Humidité",
  "workday sensor fr": "Jour travaillé",
  "action cvc": "Activité",
  "plage chauffage": "Plage en cours",
  "mop intensity": "Débit d'eau",
  "mop mode": "Parcours de nettoyage",
  "mop route": "Parcours de nettoyage",
  "water flow": "Débit d'eau",
  "water box mode": "Débit d'eau",
  "intensité de la serpillière": "Débit d'eau",
  "intensite de la serpilliere": "Débit d'eau",
  "mode de la serpillière": "Parcours de nettoyage",
  "mode de la serpilliere": "Parcours de nettoyage",
  "clean count": "Cycles",
  "cleaning count": "Cycles",
  "cleaning cycles": "Cycles",
  "cycles de nettoyage": "Cycles",
};

export function frenchName(name) {
  if (typeof name !== "string") return name;
  return WORDS[name.trim().toLowerCase()] || name;
}

/** Titre lisible des réglages robot (comme dans l'app Roborock). */
export function vacuumPersonalLabel(entityId, name) {
  const hay = `${entityId || ""} ${name || ""}`.toLowerCase();
  if (
    /mop_intensity|water_box_mode|water_box|water_flow|water_level|intensit[eé]_de_la_serpill|intensit|d[eé]bit.*eau|eau.*serpill|serpill.*eau/.test(
      hay,
    )
  ) {
    return "Débit d'eau";
  }
  if (
    /mop_mode|mop_route|mode_de_la_serpill|parcours|pr[eé]f[eé]rence.*parcours|route.*nettoyage|route$/.test(hay)
  ) {
    return "Parcours de nettoyage";
  }
  if (/cleaning_cycles|cycles_de_nettoyage|clean_count|cleaning_count|nombre.*cycle|nombre.*passage|\bcycles\b|\bpassages\b/.test(hay)) {
    return "Cycles";
  }
  return frenchName(name) || name || "Réglage";
}

export function isWaterFlowSetting(entityId, name) {
  const hay = `${entityId || ""} ${name || ""}`.toLowerCase();
  return /mop_intensity|water_box_mode|water_box|water_flow|water_level|intensit[eé]_de_la_serpill|intensit|d[eé]bit.*eau|eau.*serpill|serpill.*eau/.test(
    hay,
  );
}

export function isMopRouteSetting(entityId, name) {
  const hay = `${entityId || ""} ${name || ""}`.toLowerCase();
  return /mop_mode|mop_route|mode_de_la_serpill|parcours|pr[eé]f[eé]rence.*parcours|route.*nettoyage/.test(hay);
}

export function isCleanCyclesSetting(entityId, name) {
  const hay = `${entityId || ""} ${name || ""}`.toLowerCase();
  return (
    /cleaning_cycles|cycles_de_nettoyage|clean_count|cleaning_count|nombre.*cycle|nombre.*passage|\bcycles\b|\bpassages\b/.test(hay) &&
    !isWaterFlowSetting(entityId, name) &&
    !isMopRouteSetting(entityId, name)
  );
}

export function labelOf(map, value, fallback) {
  if (value == null || value === "") return fallback ?? "—";
  const key = String(value).trim();
  if (map[key]) return map[key];
  const lower = key.toLowerCase();
  if (map[lower]) return map[lower];
  return fallback ?? titleCase(key);
}

export function titleCase(value) {
  const s = String(value).replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
  if (!s) return "—";
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export const labels = {
  hvacMode: (v) => labelOf(HVAC_MODE, v),
  hvacAction: (v) => labelOf(HVAC_ACTION, v, "—"),
  preset: (v) => labelOf(PRESET, v, "—"),
  media: (v) => labelOf(MEDIA, v),
  light: (v) => labelOf(LIGHT, v),
  vacuum: (v) => labelOf(VACUUM, v),
  vacuumStatus: (v) => labelOf(VACUUM_STATUS, v, null),
  vacuumMode: (v) => labelOf(VACUUM_MODE, v, "—"),
  waterFlow: (v) => labelOf(WATER_FLOW, v, labelOf(OPTION, v)),
  mopRoute: (v) => labelOf(MOP_ROUTE, v, labelOf(OPTION, v)),
  cleanCycles: (v) => labelOf(CLEAN_CYCLES, v, labelOf(OPTION, v)),
  program: (v) => labelOf(OVEN_PROGRAM, v, "—"),
  option: (v) => labelOf(OPTION, v),
  enumValue: (v) => labelOf(ENUM_FR, v, labelOf(OPTION, v)),
  binary: (v, deviceClass) => {
    if (COMMON[v]) return COMMON[v];
    const pair = BINARY[deviceClass] || ["Oui", "Non"];
    return v === "on" ? pair[0] : v === "off" ? pair[1] : titleCase(v);
  },
  domain(domain, v, setting = false) {
    if (COMMON[v]) return COMMON[v];
    if (domain === "light") return labelOf(LIGHT, v);
    if (domain === "media_player") return labelOf(MEDIA, v);
    if (domain === "vacuum") return labelOf(VACUUM, v);
    if (domain === "climate") return labelOf(HVAC_MODE, v);
    if (domain === "cover") return labelOf(COVER, v);
    if (domain === "fan") return labelOf(FAN, v);
    if (domain === "script") return labelOf(SCRIPT, v);
    if (domain === "switch" || domain === "input_boolean") return labelOf(setting ? SETTING : SWITCH, v);
    if (domain === "select" || domain === "input_select") return labelOf(OPTION, v);
    return titleCase(v);
  },
};
