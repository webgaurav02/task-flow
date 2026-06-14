"use client";

import { useEffect, useRef, useState } from "react";
import { Ic } from "./icons";
import { STATUS_META, PRIORITY_META } from "@/lib/labels";
import { dueMeta } from "@/lib/format";

export function Avatar({ member, size = 26 }) {
  const initials = member?.initials || "?";
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.4 }}>
      {initials}
    </span>
  );
}

export function PriorityBars({ level }) {
  const cls = PRIORITY_META[level]?.cls || "medium";
  return (
    <span className={`pri ${cls}`} aria-label={`${level} priority`}>
      <i />
      <i />
      <i />
    </span>
  );
}

export function Priority({ level, withText }) {
  const meta = PRIORITY_META[level] || PRIORITY_META.MEDIUM;
  return (
    <span className="pri-row">
      <PriorityBars level={level} />
      {withText && <span className={`pri-txt ${meta.cls}`}>{meta.label}</span>}
    </span>
  );
}

export function StatusPill({ status }) {
  const meta = STATUS_META[status] || STATUS_META.TODO;
  return (
    <span className={`pill ${meta.cls}`}>
      <span className="sd" />
      {meta.label}
    </span>
  );
}

export function Checkbox({ on, onClick }) {
  return (
    <button
      type="button"
      className={`cbx ${on ? "on" : ""}`}
      onClick={onClick}
      aria-pressed={on}
      aria-label="Toggle complete"
    >
      <Ic.check />
    </button>
  );
}

export function DueDate({ value }) {
  const m = dueMeta(value);
  if (!m) return <span className="due" style={{ color: "var(--ink-4)" }}>—</span>;
  return (
    <span className={`due ${m.cls}`}>
      <Ic.calendar className="ic" />
      <span>{m.label}</span>
    </span>
  );
}

export function Dropdown({ label, value, options, onChange, align, width }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const click = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const esc = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", click);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", click);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const cur = options.find((o) => o.value === value) || options.find((o) => !o.sep) || options[0];

  return (
    <div className="dd" ref={ref}>
      <button type="button" className={`dd-trigger ${open ? "on" : ""}`} onClick={() => setOpen((o) => !o)}>
        {label && <span className="lab">{label}</span>}
        <span className="val">{cur?.label}</span>
        <Ic.chevDown className="chev" />
      </button>
      {open && (
        <div className={`dd-menu ${align === "right" ? "right" : ""}`} style={width ? { minWidth: width } : null}>
          {options.map((o, i) =>
            o.sep ? (
              <div key={`sep${i}`} className="dd-sep" />
            ) : (
              <button
                type="button"
                key={o.value}
                className={`dd-opt ${o.value === value ? "sel" : ""}`}
                onClick={() => {
                  onChange(o.value);
                  setOpen(false);
                }}
              >
                {o.dot !== undefined && <span className={`proj-dot ${o.dot}`} />}
                <span>{o.label}</span>
                <Ic.check className="check" />
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}
