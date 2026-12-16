import { haOrigin } from "./origin.js";

const SUPERVISOR_REST = "http://supervisor/core/api";
const SUPERVISOR_WS = "ws://supervisor/core/websocket";

/**
 * Inside a Home Assistant add-on the Supervisor injects SUPERVISOR_TOKEN and proxies Core;
 * outside it, HA_URL and HA_TOKEN point at the public instance.
 */
export function haTarget() {
  const supervisor = process.env.SUPERVISOR_TOKEN?.trim();
  if (supervisor) {
    return { kind: "supervisor", rest: SUPERVISOR_REST, ws: SUPERVISOR_WS, token: supervisor };
  }
  const token = process.env.HA_TOKEN?.trim() || null;
  if (!token) return { kind: "none", rest: null, ws: null, token: null };
  const origin = haOrigin();
  return {
    kind: "url",
    rest: `${origin}/api`,
    ws: `${origin.replace(/^https:/, "wss:")}/api/websocket`,
    token,
  };
}

export function hasHaToken() {
  return Boolean(process.env.SUPERVISOR_TOKEN?.trim() || process.env.HA_TOKEN?.trim());
}
