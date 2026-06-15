"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Ic } from "./icons";
import { StatusPill, Priority, DueDate, Avatar, Tag } from "./primitives";
import Attachments from "./Attachments";
import { useTaskActivity } from "@/hooks/useTasks";
import { formatDateTime } from "@/lib/format";
import { catClass } from "@/lib/colors";

const ACTION_LABELS = {
  created: "Created",
  updated: "Updated",
  completed: "Marked as done",
  reopened: "Reopened",
};

export default function TaskDetail({ task, open, onClose, onEdit, onDelete, currentUser }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const esc = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const { data: activities, isLoading } = useTaskActivity(task?.id, open && !!task);

  if (!open || !mounted || !task) return null;

  const assignedToMe = task.assignee && currentUser && task.assignee.id === currentUser.id;

  return createPortal(
    <>
      <div className="drawer-scrim" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Task details">
        <div className="drawer-head">
          <h3>{task.title}</h3>
          <button className="close-x" onClick={onClose} aria-label="Close">
            <Ic.x />
          </button>
        </div>

        <div className="drawer-body">
          <div className="detail-chips">
            <StatusPill status={task.status} />
            <Priority level={task.priority} withText />
            {task.dueDate && <DueDate value={task.dueDate} />}
          </div>

          <div className="detail-grid">
            <span className="mono-label">Project</span>
            <span className="detail-val">
              {task.project ? (
                <>
                  <span className={`proj-dot filled ${catClass(task.project.name)}`} />
                  <span className="nm">{task.project.name}</span>
                </>
              ) : (
                <span style={{ color: "var(--ink-3)" }}>—</span>
              )}
            </span>

            <span className="mono-label">Assignee</span>
            <span className="detail-val">
              {task.assignee ? (
                <>
                  <Avatar name={task.assignee.name} id={task.assignee.id} me={assignedToMe} size={22} />
                  <span className="nm">
                    {task.assignee.name}
                    {assignedToMe && " (you)"}
                  </span>
                </>
              ) : (
                <span style={{ color: "var(--ink-3)", fontStyle: "italic" }}>Unassigned</span>
              )}
            </span>

            <span className="mono-label">Owner</span>
            <span className="detail-val">
              <span className="nm">
                {task.user
                  ? `${task.user.name}${currentUser && task.user.id === currentUser.id ? " (you)" : ""}`
                  : currentUser
                    ? `${currentUser.name} (you)`
                    : "—"}
              </span>
            </span>

            <span className="mono-label">Tag</span>
            <span className="detail-val">
              {task.tag ? <Tag name={task.tag} /> : <span style={{ color: "var(--ink-3)" }}>—</span>}
            </span>

            <span className="mono-label">Created</span>
            <span className="detail-val" style={{ color: "var(--ink-2)" }}>
              {formatDateTime(task.createdAt)}
            </span>
          </div>

          {task.description && (
            <div>
              <span className="mono-label" style={{ display: "block", marginBottom: 6 }}>
                Description
              </span>
              <p className="detail-desc">{task.description}</p>
            </div>
          )}

          <Attachments
            taskId={task.id}
            readOnly={Boolean(task.user && currentUser && task.user.id !== currentUser.id)}
          />

          <div>
            <span className="mono-label" style={{ display: "block", marginBottom: 12 }}>
              Activity
            </span>
            {isLoading ? (
              <p style={{ fontSize: 13, color: "var(--ink-3)" }}>Loading…</p>
            ) : !activities?.length ? (
              <p style={{ fontSize: 13, color: "var(--ink-3)" }}>No activity yet.</p>
            ) : (
              <ol className="timeline">
                {activities.map((e) => (
                  <li key={e.id} className="tl-item">
                    <span className={`tl-node ${e.action}`} />
                    <div className="tl-title">{ACTION_LABELS[e.action] || e.action}</div>
                    {e.detail && <div className="tl-detail">{e.detail}</div>}
                    <div className="tl-time">{formatDateTime(e.createdAt)}</div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>

        <div className="drawer-foot">
          <button className="btn btn-ghost" onClick={onClose}>
            Close
          </button>
          <div style={{ flex: "1 1 auto" }} />
          <button className="btn" onClick={() => onDelete(task)}>
            <Ic.trash className="ic" />
            Delete
          </button>
          <button className="btn btn-primary" onClick={() => onEdit(task)}>
            <Ic.pencil className="ic" />
            Edit
          </button>
        </div>
      </aside>
    </>,
    document.body
  );
}
