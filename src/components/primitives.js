"use client";

import { useEffect, useRef, useState } from "react";
import { Ic } from "./icons";
import { STATUS_META, PRIORITY_META } from "@/lib/labels";
import { dueMeta } from "@/lib/format";
import { catClass, initialsOf } from "@/lib/colors";

export function Avatar({ name, id, me = false, size = 26 }) {
  return (
    <span
      className={`avatar ${catClass(id || name)} ${me ? "me" : ""}`}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      title={name}
    >
      {initialsOf(name)}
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

export function Tag({ name }) {
  if (!name) return null;
  return (
    <span className={`t-tag ${catClass(name)}`}>
      <i className="tdot" />
      {name}
    </span>
  );
}

export function ProjectChip({ project }) {
  if (!project) return null;
  return (
    <span className={`t-proj ${catClass(project.name)}`}>
      <span className="pdot" />
      {project.name}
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
    <span className={`due ${m.cls}`} title={new Date(value).toLocaleDateString()}>
      <Ic.calendar className="ic" />
      <span>{m.label}</span>
      {m.days < 0 && <span className="late">{Math.abs(m.days)}d late</span>}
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
                {o.dot !== undefined && <span className={`proj-dot ${o.dot} ${o.catSeed ? catClass(o.catSeed) : ""}`} />}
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
