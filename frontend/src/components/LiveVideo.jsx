// frontend/src/components/LiveVideo.jsx
import React, { useEffect, useRef, useState } from "react";
import { videoSocket } from "../api";

const RETRY_MS = 2000;

/** Shows the JPEG pictures the backend sends, and reconnects when the link drops. */
export default function LiveVideo({ cameraId, simulated }) {
  const img = useRef(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    let socket;
    let timer;
    let closed = false;
    let url = null;

    function connect() {
      socket = videoSocket(cameraId);
      socket.binaryType = "blob";
      socket.onmessage = ({ data }) => {
        const next = URL.createObjectURL(data);
        if (img.current) img.current.src = next;
        if (url) URL.revokeObjectURL(url);
        url = next;
        setConnected(true);
      };
      socket.onclose = () => {
        if (closed) return;
        setConnected(false);
        timer = setTimeout(connect, RETRY_MS);
      };
    }
    connect();
    return () => {
      closed = true;
      clearTimeout(timer);
      socket.close();
      if (url) URL.revokeObjectURL(url);
    };
  }, [cameraId]);

  return (
    <div className="video">
      <img
        ref={img}
        hidden={!connected}
        alt={simulated ? "Simulated junction seen from above" : `Live picture from camera ${cameraId}`}
      />
      {!connected && <p>Waiting for the picture…</p>}
    </div>
  );
}
