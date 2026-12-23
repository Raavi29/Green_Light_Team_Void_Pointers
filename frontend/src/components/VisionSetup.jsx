// frontend/src/components/VisionSetup.jsx
import React from "react";

/** Shown instead of a control that can't work until the detector is installed. */
export default function VisionSetup() {
  return (
    <p className="muted">
      This needs the vehicle detector. In the SIH-2025 folder, run{" "}
      <code>pip install -r requirements-vision.txt</code> and restart the backend.
    </p>
  );
}
