export function haOrigin() {
  const raw = process.env.HA_URL?.trim() || "https://homeassistant.local:8123";
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw badUrl();
  }
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) throw badUrl();
  if (url.pathname !== "/" && url.pathname !== "") throw badUrl();
  return url.origin;
}

function badUrl() {
  const err = new Error("bad-url");
  err.code = "bad-url";
  return err;
}
