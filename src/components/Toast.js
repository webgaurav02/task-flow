"use client";

import { useEffect } from "react";
import { Ic } from "./icons";

export default function Toast({ message, onClose }) {
  useEffect(() => {
    if (!message) return;
    const id = setTimeout(onClose, 4000);
    return () => clearTimeout(id);
  }, [message, onClose]);

  if (!message) return null;

  return (
    <div className="toast" role="status" aria-live="polite">
      <span>{message}</span>
      <button onClick={onClose} aria-label="Dismiss">
        <Ic.x />
      </button>
    </div>
  );
}
