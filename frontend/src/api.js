// frontend/src/api.js
export const BASE = import.meta.env.VITE_BACKEND_URL || `http://${window.location.hostname}:8000`;

/** Calls the backend. Throws an Error with `status` set when the backend refuses. */
async function call(path, options) {
  const res = await fetch(BASE + path, options);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw Object.assign(new Error(body.error || `The backend answered ${res.status}.`), { status: res.status });
  }
  return body;
}

const forCamera = (path, cameraId) => `${path}?${new URLSearchParams({ camera_id: cameraId })}`;

export const fetchStatus = () => call("/status");
export const fetchLiveData = (cameraId) => call(forCamera("/live_data", cameraId));
export const fetchHistory = (cameraId) => call(forCamera("/history", cameraId));

export const uploadFrame = (dataUrl) =>
  call("/upload_frame", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ frame: dataUrl }),
  });

export const startStream = (cameraId, source) =>
  call("/start_stream", { method: "POST", body: new URLSearchParams({ camera_id: cameraId, source }) });

export const stopStream = (cameraId) =>
  call("/stop_stream", { method: "POST", body: new URLSearchParams({ camera_id: cameraId }) });

export const videoSocket = (cameraId) =>
  new WebSocket(`${BASE.replace(/^http/, "ws")}/ws/video/${encodeURIComponent(cameraId)}`);
