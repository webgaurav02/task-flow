"use client";

import { TABS } from "@/lib/labels";

export default function StatusTabs({ value, onChange, counts }) {
  return (
    <div className="tabs">
      {TABS.map((t) => (
        <button
          key={t.id}
          className={`tab ${value === t.id ? "active" : ""}`}
          onClick={() => onChange(t.id)}
        >
          {t.label}
          <span className="cnt">{counts?.[t.id] ?? 0}</span>
        </button>
      ))}
    </div>
  );
}
