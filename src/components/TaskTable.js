"use client";

import { useEffect, useState } from "react";
import { Ic } from "./icons";
import { Checkbox, Priority, DueDate, Avatar, StatusPill } from "./primitives";

function TableHead({ sort, onSort }) {
  const SortLabel = ({ field, children }) => (
    <button className="th-sort" onClick={() => onSort(field)}>
      {children}
      {sort === field && <Ic.sort className="ic" />}
    </button>
  );
  return (
    <div className="thead tcols">
      <span />
      <SortLabel field="title">Task</SortLabel>
      <SortLabel field="priority">Priority</SortLabel>
      <SortLabel field="dueDate">Due Date</SortLabel>
      <span className="mono-label">Assignee</span>
      <span className="mono-label">Status</span>
    </div>
  );
}

function TaskRow({ task, readOnly, menuOpen, onMenu, onToggle, onEdit, onActivity, onDelete }) {
  const done = task.status === "DONE";
  return (
    <div className={`trow tcols ${done ? "done" : ""}`}>
      <Checkbox on={done} onClick={readOnly ? undefined : () => onToggle(task)} />

      <div className="t-title-wrap">
        <div className="t-title">{task.title}</div>
        <div className="t-meta">
          {task.project && (
            <span className="t-proj">
              <span className="pdot" />
              {task.project.name}
            </span>
          )}
          {task.tag && <span className="t-tag">{task.tag}</span>}
          {task.user && (
            <span className="t-proj">
              <Ic.layers style={{ width: 12, height: 12 }} />
              {task.user.name}
            </span>
          )}
        </div>
      </div>

      <Priority level={task.priority} withText />

      <DueDate value={task.dueDate} />

      <div className="assignee">
        {task.assignee ? (
          <>
            <Avatar member={task.assignee} />
            <span className="nm">{task.assignee.name}</span>
          </>
        ) : (
          <span className="nm" style={{ color: "var(--ink-4)" }}>
            Unassigned
          </span>
        )}
      </div>

      <StatusPill status={task.status} />

      {!readOnly && (
        <button className="row-actions" aria-label="More actions" onClick={onMenu}>
          <Ic.more />
        </button>
      )}
      {!readOnly && menuOpen && (
        <div className="row-menu">
          <button className="dd-opt" onClick={() => onEdit(task)}>
            <Ic.pencil />
            <span>Edit</span>
          </button>
          <button className="dd-opt" onClick={() => onActivity(task)}>
            <Ic.history />
            <span>History</span>
          </button>
          <button className="dd-opt" onClick={() => onDelete(task)}>
            <Ic.trash />
            <span>Delete</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default function TaskTable({
  rows,
  loading,
  error,
  sort,
  onSort,
  onToggle,
  onEdit,
  onActivity,
  onDelete,
  readOnly = false,
}) {
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    if (!openId) return;
    const fn = (e) => {
      if (!e.target.closest(".row-menu") && !e.target.closest(".row-actions")) setOpenId(null);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, [openId]);

  return (
    <div className="table">
      <TableHead sort={sort} onSort={onSort} />
      {loading ? (
        Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton-row tcols">
            <span />
            <div className="skeleton-bar" style={{ width: "60%" }} />
            <div className="skeleton-bar" style={{ width: 40 }} />
            <div className="skeleton-bar" style={{ width: 60 }} />
            <div className="skeleton-bar" style={{ width: 90 }} />
            <div className="skeleton-bar" style={{ width: 70 }} />
          </div>
        ))
      ) : error ? (
        <div className="empty">
          <div className="em-mark">
            <Ic.inbox />
          </div>
          <b>Couldn’t load tasks</b>
          <span className="em-sub">{error}</span>
        </div>
      ) : rows.length === 0 ? (
        <div className="empty">
          <div className="em-mark">
            <Ic.inbox />
          </div>
          <b>No tasks match</b>
          <span className="em-sub">Try clearing filters or adjusting your search.</span>
        </div>
      ) : (
        rows.map((task) => (
          <TaskRow
            key={task.id}
            task={task}
            readOnly={readOnly}
            menuOpen={openId === task.id}
            onMenu={() => setOpenId(openId === task.id ? null : task.id)}
            onToggle={onToggle}
            onEdit={(t) => {
              setOpenId(null);
              onEdit(t);
            }}
            onActivity={(t) => {
              setOpenId(null);
              onActivity(t);
            }}
            onDelete={(t) => {
              setOpenId(null);
              onDelete(t);
            }}
          />
        ))
      )}
    </div>
  );
}
