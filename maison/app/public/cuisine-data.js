/** Programmes démarrables via hon.turn_on_oven (codes hOn du H6). */
export const OVEN_START_PROGRAMS = [
  { value: "5", label: "Conventionnel" },
  { value: "10", label: "Taylor Bake" },
  { value: "6", label: "Chaleur tournante" },
  { value: "4", label: "Sole + ventilateur" },
  { value: "3", label: "Sole" },
  { value: "23", label: "Multi-niveaux" },
  { value: "54", label: "Soft+" },
];

/** Fonctions courantes des fours Haier, clés alignées sur sensor.oven_program_name. */
export const PROGRAMS = [
  { keys: ["conventional", "bake"], name: "Conventionnel", heat: "Sole + voûte", temp: "50 – 250 °C", best: "180 °C", use: "Cuisson classique sur un niveau : gâteaux, quiches, rôtis, gratins." },
  { keys: ["fan", "hot_air", "turbo"], name: "Chaleur tournante", heat: "Air pulsé", temp: "50 – 250 °C", best: "170 °C", use: "Plusieurs plaques à la fois, cuisson homogène, biscuits, légumes rôtis." },
  { keys: ["fan grill", "fan_grill", "roast"], name: "Gril ventilé", heat: "Gril + ventilation", temp: "150 – 230 °C", best: "200 °C", use: "Volailles, gros rôtis, gigot : doré dehors, juteux dedans." },
  { keys: ["grill"], name: "Gril", heat: "Voûte intense", temp: "200 – 250 °C", best: "230 °C", use: "Gratiner, griller côtes et brochettes, toasts. Porte fermée, plat en haut." },
  { keys: ["bottom"], name: "Sole", heat: "Chaleur du bas", temp: "100 – 220 °C", best: "180 °C", use: "Fond de tarte croustillant, finir une cuisson par le dessous." },
  { keys: ["pizza"], name: "Pizza", heat: "Sole renforcée + air", temp: "200 – 250 °C", best: "250 °C", use: "Pizzas, focaccias et pains plats bien croustillants." },
  { keys: ["eco"], name: "Éco", heat: "Basse consommation", temp: "150 – 220 °C", best: "180 °C", use: "Cuissons longues sans ouvrir la porte : rôtis, plats mijotés." },
  { keys: ["steam"], name: "Vapeur", heat: "Vapeur + chaleur", temp: "40 – 230 °C", best: "100 °C", use: "Pains, poissons et légumes moelleux, réchauffer sans dessécher." },
  { keys: ["air_fry"], name: "Friteuse à air", heat: "Air très chaud", temp: "180 – 230 °C", best: "200 °C", use: "Frites, nuggets, légumes croustillants avec très peu d'huile." },
  { keys: ["defrost"], name: "Décongélation", heat: "Air sans chauffe", temp: "—", best: "—", use: "Décongeler en douceur viandes, poissons et pâtisseries." },
  { keys: ["warm"], name: "Maintien au chaud", heat: "Chaleur douce", temp: "60 – 90 °C", best: "70 °C", use: "Garder un plat prêt au chaud, chauffer les assiettes." },
  { keys: ["multi"], name: "Multi-cuisson", heat: "Air + sole + voûte", temp: "50 – 250 °C", best: "180 °C", use: "Repas complet sur plusieurs niveaux sans mélange d'odeurs." },
];

export const DISH_KINDS = [
  ["all", "Tout"],
  ["viande", "Viandes"],
  ["poisson", "Poissons"],
  ["legume", "Légumes"],
  ["plat", "Gratins et plats"],
  ["patisserie", "Pâtisserie"],
  ["pain", "Pains et pizzas"],
];

/** Repères indicatifs, four préchauffé. Durée en minutes. */
export const DISHES = [
  { kind: "viande", name: "Poulet rôti (1,5 kg)", program: "Gril ventilé", temp: 200, minutes: 75, tip: "Arroser à mi-cuisson, laisser reposer 10 min." },
  { kind: "viande", name: "Rôti de bœuf (1 kg, saignant)", program: "Chaleur tournante", temp: 210, minutes: 35, tip: "Sortir la viande du frigo 1 h avant." },
  { kind: "viande", name: "Rôti de porc (1 kg)", program: "Chaleur tournante", temp: 180, minutes: 70, tip: "Cœur à 68 °C pour un rôti tendre." },
  { kind: "viande", name: "Gigot d'agneau (2 kg)", program: "Gril ventilé", temp: 190, minutes: 60, tip: "Rosé : 15 min par 500 g." },
  { kind: "poisson", name: "Pavés de saumon", program: "Chaleur tournante", temp: 180, minutes: 15, tip: "Côté peau en dessous." },
  { kind: "poisson", name: "Dorade entière", program: "Conventionnel", temp: 200, minutes: 25, tip: "Citron et herbes dans le ventre." },
  { kind: "poisson", name: "Papillotes de cabillaud", program: "Chaleur tournante", temp: 190, minutes: 20, tip: "Bien fermer les papillotes." },
  { kind: "legume", name: "Légumes rôtis", program: "Chaleur tournante", temp: 200, minutes: 35, tip: "Une seule couche, remuer à mi-cuisson." },
  { kind: "legume", name: "Pommes de terre entières", program: "Conventionnel", temp: 200, minutes: 50, tip: "Piquer la peau avec une fourchette." },
  { kind: "legume", name: "Frites maison", program: "Friteuse à air", temp: 200, minutes: 25, tip: "Ou chaleur tournante 220 °C, 30 min." },
  { kind: "plat", name: "Gratin dauphinois", program: "Conventionnel", temp: 160, minutes: 75, tip: "Couvrir si le dessus dore trop vite." },
  { kind: "plat", name: "Lasagnes", program: "Conventionnel", temp: 180, minutes: 45, tip: "Laisser reposer 10 min avant de couper." },
  { kind: "plat", name: "Quiche lorraine", program: "Conventionnel", temp: 200, minutes: 35, tip: "Plat en bas pour un fond croustillant." },
  { kind: "patisserie", name: "Gâteau au yaourt", program: "Conventionnel", temp: 180, minutes: 35, tip: "La lame doit ressortir sèche." },
  { kind: "patisserie", name: "Fondant au chocolat", program: "Conventionnel", temp: 180, minutes: 22, tip: "Cœur encore tremblant à la sortie." },
  { kind: "patisserie", name: "Tarte aux pommes", program: "Conventionnel", temp: 200, minutes: 35, tip: "Précuire le fond 10 min." },
  { kind: "patisserie", name: "Cookies", program: "Chaleur tournante", temp: 180, minutes: 11, tip: "Ils durcissent en refroidissant." },
  { kind: "pain", name: "Pizza maison", program: "Pizza", temp: 250, minutes: 12, tip: "Bien préchauffer, plaque chaude." },
  { kind: "pain", name: "Pain maison", program: "Conventionnel", temp: 230, minutes: 35, tip: "Un bol d'eau dans le four pour la croûte." },
  { kind: "pain", name: "Croissants surgelés", program: "Chaleur tournante", temp: 180, minutes: 18, tip: "Directement sortis du congélateur." },
];

export const TIMER_PRESETS = [1, 3, 5, 10, 15, 30, 45, 60];
