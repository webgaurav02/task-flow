"use client";

import Link from "next/link";
import { Ic } from "./icons";
import { Avatar } from "./primitives";
import { useProjects } from "@/hooks/useTasks";

const NAV = [
  { id: "all", label: "All Tasks", icon: "layers", key: "all" },
  { id: "today", label: "Today", icon: "today", key: "today" },
  { id: "upcoming", label: "Upcoming", icon: "upcoming", key: "upcoming" },
  { id: "priority", label: "High Priority", icon: "flag", key: "high" },
  { id: "completed", label: "Completed", icon: "done", key: "done" },
];

function initialsOf(name) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function Sidebar({
  view,
  onView,
  counts,
  user,
  isAdmin,
  adminPage,
  projectId,
  onProject,
}) {
  const { data: projects } = useProjects();
  const onAdmin = Boolean(adminPage);

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark" />
        <div className="brand-name">
          Task<span>flow</span>
        </div>
      </div>

      <div className="side-scroll">
        <div className="nav-group">
          <span className="mono-label">Workspace</span>
          {NAV.map((n) => {
            const Icon = Ic[n.icon];
            const active = !onAdmin && !projectId && view === n.id;
            return (
              <button key={n.id} className={`nav-item ${active ? "active" : ""}`} onClick={() => onView?.(n.id)}>
                <Icon className="ic" />
                <span>{n.label}</span>
                <span className="nav-count">{counts?.[n.key] ?? ""}</span>
              </button>
            );
          })}
        </div>

        {isAdmin && (
          <div className="nav-group">
            <span className="mono-label">Admin</span>
            <Link href="/admin" className={`nav-item ${adminPage === "tasks" ? "active" : ""}`}>
              <Ic.layers className="ic" />
              <span>All Tasks</span>
            </Link>
            <Link href="/admin/users" className={`nav-item ${adminPage === "users" ? "active" : ""}`}>
              <Ic.users className="ic" />
              <span>Users</span>
            </Link>
          </div>
        )}

        <div className="nav-group">
          <span className="mono-label">Projects</span>
          {(projects || []).map((p) => (
            <button
              key={p.id}
              className={`nav-item ${!onAdmin && projectId === p.id ? "active" : ""}`}
              onClick={() => onProject?.(p.id)}
            >
              <span className={`proj-dot ${p.dot}`} />
              <span>{p.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="side-foot">
        <div className="user-chip">
          <Avatar member={{ initials: initialsOf(user?.name) }} size={30} />
          <span className="user-meta">
            <b>{user?.name || "—"}</b>
            <small>{user?.role === "ADMIN" ? "Admin" : "Member"}</small>
          </span>
        </div>
      </div>
    </aside>
  );
}
