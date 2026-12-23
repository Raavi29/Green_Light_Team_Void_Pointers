// frontend/src/useBackend.js
import { useEffect, useRef, useState } from "react";
import { fetchHistory, fetchLiveData, fetchStatus } from "./api";

const LIVE_MS = 1000;
const STATUS_MS = 4000;

/** Runs `task` now and then again `ms` after it finishes, until the effect is cleaned up. */
function repeat(task, ms) {
  let timer;
  let stopped = false;
  const loop = async () => {
    await task(() => stopped);
    if (!stopped) timer = setTimeout(loop, ms);
  };
  loop();
  return () => {
    stopped = true;
    clearTimeout(timer);
  };
}

/** Which cameras exist, and whether the backend can be reached at all. */
export function useStatus() {
  const [state, setState] = useState({ online: null, cameras: [], visionReady: false });
  const [round, setRound] = useState(0);
  useEffect(
    () =>
      repeat(async (stopped) => {
        try {
          const status = await fetchStatus();
          if (!stopped()) setState({ online: true, cameras: status.cameras, visionReady: status.vision_ready });
        } catch {
          if (!stopped()) setState((old) => ({ ...old, online: false }));
        }
      }, STATUS_MS),
    [round]
  );
  return { ...state, refresh: () => setRound((r) => r + 1) };
}

/** Live numbers of one camera, and its past cycles whenever a new one is finished. */
export function useJunction(cameraId) {
  const [live, setLive] = useState(null);
  const [history, setHistory] = useState([]);
  const newest = useRef(null);

  useEffect(() => {
    setLive(null);
    setHistory([]);
    newest.current = null;
    if (!cameraId) return undefined;
    return repeat(async (stopped) => {
      try {
        const data = await fetchLiveData(cameraId);
        if (stopped()) return;
        setLive(data);
        const latest = data.cycle_log[0]?.timestamp;
        if (latest && latest !== newest.current) {
          const past = await fetchHistory(cameraId);
          if (stopped()) return;
          newest.current = latest;
          setHistory(past.history);
        }
      } catch {
        // useStatus() reports that the backend is gone. Keep the last numbers until it is back.
      }
    }, LIVE_MS);
  }, [cameraId]);

  return { live, history };
}
