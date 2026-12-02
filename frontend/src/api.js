// Calls to the local adapter. Every call resolves to { ok, data } or { ok: false, error }.
export async function api(path, options = {}) {
  try {
    const response = await fetch(`/api${path}`, {
      method: options.body ? "POST" : "GET",
      headers: options.body ? { "Content-Type": "application/json" } : undefined,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return { ok: false, error: data.error || `Request failed (${response.status}).`, detail: data.detail };
    return { ok: true, data };
  } catch (_) {
    return { ok: false, error: "The local adapter is not reachable. Start it with `npm run adapter`." };
  }
}

export function formatDuration(ns) {
  if (ns === null || ns === undefined) return "Not available";
  if (ns >= 1e9) return `${(ns / 1e9).toFixed(2)} s`;
  if (ns >= 1e6) return `${(ns / 1e6).toFixed(2)} ms`;
  return `${(ns / 1e3).toFixed(1)} µs`;
}

export function formatBytes(bytes) {
  if (bytes === null || bytes === undefined) return "Not available";
  if (bytes >= 1048576) return `${(bytes / 1048576).toFixed(2)} MiB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
  return `${Math.round(bytes)} B`;
}

export function shortRoot(root) {
  if (!root) return "Not available";
  const text = root.hex || `${root.limb0} / ${root.limb1}`;
  return text.length > 26 ? `${text.slice(0, 14)}…${text.slice(-10)}` : text;
}
