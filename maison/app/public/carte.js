const NS = "http://www.w3.org/2000/svg";

const COS = Math.cos(Math.PI / 6);
const SIN = Math.sin(Math.PI / 6);
const WALL_H = 0.52;
const SELECT_LIFT = 0.16;
const ROOM_GAP = 0.08;

const PALETTE = [
  { floor: "#2f4f6b", wall: "#243d54", wall2: "#1b3044", glow: "#7ec8ef" },
  { floor: "#6b4f2f", wall: "#543e24", wall2: "#43311c", glow: "#ffc23d" },
  { floor: "#4b3f6b", wall: "#3b3256", wall2: "#2e2744", glow: "#b7a6ef" },
  { floor: "#2f6b55", wall: "#245443", wall2: "#1c4336", glow: "#5fd38d" },
  { floor: "#6b3f4a", wall: "#54323b", wall2: "#432830", glow: "#ff8a9a" },
  { floor: "#3f5a6b", wall: "#324856", wall2: "#283944", glow: "#8fd0ea" },
  { floor: "#5a5340", wall: "#474233", wall2: "#383428", glow: "#e0d3a0" },
  { floor: "#3f4a6b", wall: "#323b56", wall2: "#282f44", glow: "#9aabef" },
];

const SLOTS = [
  { test: /salon|living|s[ée]jour/i, x: 0, y: 0, w: 4.2, d: 3.2 },
  { test: /cuisine|kitchen/i, x: 4.2, y: 0, w: 2.8, d: 2.2 },
  { test: /chambre|bedroom/i, x: 4.2, y: 2.2, w: 2.8, d: 2.6 },
  { test: /escalier|stairs/i, x: 0, y: 3.2, w: 2.1, d: 2.0 },
  { test: /salle de bain|\bsdb\b|bain|bath/i, x: 2.1, y: 3.2, w: 2.1, d: 2.0 },
  { test: /bureau|office/i, x: 4.2, y: 4.8, w: 2.8, d: 1.8 },
  { test: /entr[ée]e|hall|couloir/i, x: 0, y: 5.2, w: 2.1, d: 1.6 },
  { test: /jardin|ext[ée]rieur|terrasse|garage|dehors/i, x: 7.0, y: 0, w: 2.2, d: 3.2 },
];

function svgEl(tag, attrs = {}) {
  const node = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}

function iso(x, y, z = 0) {
  return [(x - y) * COS, (x + y) * SIN - z];
}

function poly(points) {
  return points.map(([x, y]) => `${x.toFixed(3)},${y.toFixed(3)}`).join(" ");
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.d && a.y + a.d > b.y;
}

/** Place les pièces connues sur un plan, puis range les autres en grille. */
export function layoutRooms(rooms) {
  const used = new Set();
  const placed = [];
  const leftover = [];
  for (const room of rooms || []) {
    const slot = SLOTS.find((item) => item.test.test(room.name || "") && !used.has(item) && !placed.some((p) => overlaps(p, item)));
    if (slot) {
      used.add(slot);
      placed.push({ ...room, x: slot.x, y: slot.y, w: slot.w, d: slot.d });
    } else leftover.push(room);
  }
  let maxX = 0;
  let maxY = 0;
  for (const room of placed) {
    maxX = Math.max(maxX, room.x + room.w);
    maxY = Math.max(maxY, room.y + room.d);
  }
  const cellW = 2.4;
  const cellD = 2.0;
  const gap = 0.22;
  const colH = Math.max(maxY, 4.4);
  let cx = placed.length ? maxX + 0.28 : 0;
  let cy = 0;
  for (const room of leftover) {
    if (cy > 0 && cy + cellD > colH) {
      cy = 0;
      cx += cellW + gap;
    }
    placed.push({ ...room, x: cx, y: cy, w: cellW, d: cellD });
    cy += cellD + gap;
  }
  return placed.map((room, index) => ({
    ...room,
    x: room.x + ROOM_GAP / 2,
    y: room.y + ROOM_GAP / 2,
    w: Math.max(0.6, room.w - ROOM_GAP),
    d: Math.max(0.6, room.d - ROOM_GAP),
    palette: PALETTE[index % PALETTE.length],
  }));
}

function boundsOf(rooms, mode) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const consider = (x, y) => {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  };
  for (const room of rooms) {
    const corners = [
      [room.x, room.y],
      [room.x + room.w, room.y],
      [room.x + room.w, room.y + room.d],
      [room.x, room.y + room.d],
    ];
    for (const [x, y] of corners) {
      if (mode === "plan") consider(x, y);
      else {
        const [ix, iy] = iso(x, y, 0);
        consider(ix, iy);
        const [tx, ty] = iso(x, y, WALL_H + SELECT_LIFT);
        consider(tx, ty);
      }
    }
  }
  if (!Number.isFinite(minX)) return { minX: 0, minY: 0, width: 10, height: 8 };
  const pad = mode === "plan" ? 0.7 : 0.9;
  return { minX: minX - pad, minY: minY - pad, width: maxX - minX + pad * 2, height: maxY - minY + pad * 2 };
}

function roomActivity(room, devices) {
  const list = (room.devices || []).map((id) => devices.get(id)).filter(Boolean);
  let lightsOn = 0;
  let active = 0;
  for (const device of list) {
    const ctrl = device.primary;
    if (!ctrl) continue;
    if (ctrl.domain === "light" && ctrl.on) lightsOn += 1;
    if (ctrl.on || ctrl.state === "cleaning" || ctrl.state === "playing" || ctrl.state === "heat") active += 1;
  }
  return { count: list.length, lightsOn, active };
}

function labelNode(text, x, y, cls, size) {
  const node = svgEl("text", {
    x: x.toFixed(3),
    y: y.toFixed(3),
    class: cls,
    "text-anchor": "middle",
    "dominant-baseline": "middle",
    "font-size": String(size),
  });
  node.textContent = text;
  return node;
}

function drawPlanRoom(room, selected, activity) {
  const g = svgEl("g", {
    class: `carte-room${selected ? " is-selected" : ""}${activity.lightsOn ? " is-lit" : ""}`,
    "data-room": room.id,
    role: "button",
    tabindex: "0",
    "aria-pressed": selected ? "true" : "false",
    "aria-label": room.name,
  });
  const floor = svgEl("rect", {
    class: "carte-floor",
    x: room.x,
    y: room.y,
    width: room.w,
    height: room.d,
    rx: 0.08,
    fill: room.palette.floor,
  });
  g.appendChild(floor);
  g.appendChild(labelNode(room.name, room.x + room.w / 2, room.y + room.d / 2 - 0.12, "carte-label", 0.46));
  const hint = activity.lightsOn ? `${activity.lightsOn} lumière${activity.lightsOn > 1 ? "s" : ""}` : `${activity.count} appareil${activity.count > 1 ? "s" : ""}`;
  g.appendChild(labelNode(hint, room.x + room.w / 2, room.y + room.d / 2 + 0.3, "carte-hint", 0.28));
  return g;
}

function drawIsoRoom(room, selected, activity) {
  const lift = selected ? SELECT_LIFT : 0;
  const top = WALL_H + lift;
  const x0 = room.x;
  const y0 = room.y;
  const x1 = room.x + room.w;
  const y1 = room.y + room.d;
  const g = svgEl("g", {
    class: `carte-room${selected ? " is-selected" : ""}${activity.lightsOn ? " is-lit" : ""}`,
    "data-room": room.id,
    role: "button",
    tabindex: "0",
    "aria-pressed": selected ? "true" : "false",
    "aria-label": room.name,
  });

  // Sol en haut, murs avant vers le bas : volume isométrique lisible.
  const wallLeft = [iso(x0, y1, top), iso(x1, y1, top), iso(x1, y1, lift), iso(x0, y1, lift)];
  const wallRight = [iso(x1, y0, top), iso(x1, y1, top), iso(x1, y1, lift), iso(x1, y0, lift)];
  const floor = [iso(x0, y0, top), iso(x1, y0, top), iso(x1, y1, top), iso(x0, y1, top)];

  g.appendChild(svgEl("polygon", { class: "carte-wall carte-wall-left", points: poly(wallLeft), fill: room.palette.wall }));
  g.appendChild(svgEl("polygon", { class: "carte-wall carte-wall-right", points: poly(wallRight), fill: room.palette.wall2 }));
  g.appendChild(svgEl("polygon", { class: "carte-floor", points: poly(floor), fill: room.palette.floor }));

  const [lx, ly] = iso((x0 + x1) / 2, (y0 + y1) / 2, top);
  g.appendChild(labelNode(room.name, lx, ly - 0.1, "carte-label", 0.46));
  const hint = activity.lightsOn ? `${activity.lightsOn} lumière${activity.lightsOn > 1 ? "s" : ""}` : `${activity.count} appareil${activity.count > 1 ? "s" : ""}`;
  g.appendChild(labelNode(hint, lx, ly + 0.26, "carte-hint", 0.28));
  return g;
}

function bindRoom(node, onSelect) {
  const pick = () => onSelect(node.dataset.room);
  node.addEventListener("click", pick);
  node.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      pick();
    }
  });
}

/**
 * Dessine le plan 2D ou la vue 3D isométrique.
 * `onSelect(roomId)` est appelé au toucher d'une pièce.
 */
export function renderHouseMap(svg, rooms, { mode = "iso", selectedId = null, devices = new Map(), onSelect } = {}) {
  const laid = layoutRooms(rooms);
  svg.replaceChildren();
  svg.setAttribute("class", `carte-svg carte-svg-${mode}`);
  svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
  if (!laid.length) {
    svg.setAttribute("viewBox", "0 0 10 6");
    const empty = svgEl("text", { x: "5", y: "3", class: "carte-empty", "text-anchor": "middle", "font-size": "0.55" });
    empty.textContent = "Aucune pièce à afficher";
    svg.appendChild(empty);
    return laid;
  }

  const box = boundsOf(laid, mode);
  svg.setAttribute("viewBox", `${box.minX} ${box.minY} ${box.width} ${box.height}`);

  if (mode === "plan") {
    const pad = 0.28;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const room of laid) {
      minX = Math.min(minX, room.x);
      minY = Math.min(minY, room.y);
      maxX = Math.max(maxX, room.x + room.w);
      maxY = Math.max(maxY, room.y + room.d);
    }
    svg.appendChild(
      svgEl("rect", {
        class: "carte-slab",
        x: minX - pad,
        y: minY - pad,
        width: maxX - minX + pad * 2,
        height: maxY - minY + pad * 2,
        rx: 0.18,
      }),
    );
    for (const room of laid) {
      const node = drawPlanRoom(room, room.id === selectedId, roomActivity(room, devices));
      if (onSelect) bindRoom(node, onSelect);
      svg.appendChild(node);
    }
    return laid;
  }

  const ordered = [...laid].sort((a, b) => a.x + a.y - (b.x + b.y) || a.x - b.x);
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const room of laid) {
    minX = Math.min(minX, room.x);
    minY = Math.min(minY, room.y);
    maxX = Math.max(maxX, room.x + room.w);
    maxY = Math.max(maxY, room.y + room.d);
  }
  const slab = [
    iso(minX - 0.25, minY - 0.25, -0.08),
    iso(maxX + 0.25, minY - 0.25, -0.08),
    iso(maxX + 0.25, maxY + 0.25, -0.08),
    iso(minX - 0.25, maxY + 0.25, -0.08),
  ];
  svg.appendChild(svgEl("polygon", { class: "carte-slab", points: poly(slab) }));

  for (const room of ordered) {
    const node = drawIsoRoom(room, room.id === selectedId, roomActivity(room, devices));
    if (onSelect) bindRoom(node, onSelect);
    svg.appendChild(node);
  }
  return laid;
}

/** Met à jour sélection et lumières sans tout redessiner. */
export function paintHouseMap(svg, rooms, { selectedId = null, devices = new Map() } = {}) {
  for (const room of rooms || []) {
    const node = svg.querySelector(`[data-room="${CSS.escape(room.id)}"]`);
    if (!node) continue;
    const activity = roomActivity(room, devices);
    const selected = room.id === selectedId;
    node.classList.toggle("is-selected", selected);
    node.classList.toggle("is-lit", activity.lightsOn > 0);
    node.setAttribute("aria-pressed", selected ? "true" : "false");
    const hint = node.querySelector(".carte-hint");
    if (hint) {
      hint.textContent = activity.lightsOn
        ? `${activity.lightsOn} lumière${activity.lightsOn > 1 ? "s" : ""}`
        : `${activity.count} appareil${activity.count > 1 ? "s" : ""}`;
    }
  }
}
