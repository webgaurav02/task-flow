"use client";

import { Ic } from "./icons";
import ThemeToggle from "./ThemeToggle";
import { useLogout } from "@/hooks/useAuth";

export default function Topbar({ searchRef, query, onQuery, onCreate }) {
  const logout = useLogout();

  return (
    <header className="topbar">
      <div className="search">
        <Ic.search style={{ color: "var(--ink-3)", flex: "0 0 auto" }} />
        <input
          ref={searchRef}
          placeholder="Search tasks, projects, people…"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
        />
        <span className="kbd">⌘K</span>
      </div>
      <div className="topbar-spacer" />
      <ThemeToggle />
      <button className="icon-btn" aria-label="Log out" onClick={() => logout.mutate()}>
        <Ic.logout />
      </button>
      {onCreate && (
        <button className="btn btn-primary" onClick={onCreate}>
          <Ic.plus className="ic" />
          <span className="btn-label">Create Task</span>
        </button>
      )}
    </header>
  );
}
