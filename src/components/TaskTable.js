"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Ic } from "./icons";
import { Checkbox, Priority, DueDate, Avatar, StatusPill, Tag, ProjectChip } from "./primitives";
import { STATUS_OPTIONS } from "@/lib/labels";

const RAIL = { HIGH: "var(--accent)", LOW: "var(--pri-low)", MEDIUM: "transparent" };

function FloatPop({ anchorRef, open, className, role, align = "left", children }) {
  const ref = useRef(null);
  const [style, setStyle] = useState({ position: "fixed", top: 0, left: 0, right: "auto", visibility: "hidden" });

  useEffect(() => {
    if (!open) return;
    const place = () => {
      const a = anchorRef.current;
      const el = ref.current;
      if (!a || !el) return;
      const ar = a.getBoundingClientRect();
      const er = el.getBoundingClientRect();
      const gap = 6;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let top = ar.bottom + gap;
      if (top + er.height > vh - 8 && ar.top - gap - er.height > 8) top = ar.top - gap - er.height;
      let left = align === "right" ? ar.right - er.width : ar.left;
      left = Math.max(8, Math.min(left, vw - er.width - 8));
      setStyle({ position: "fixed", top, left, right: "auto", visibility: "visible" });
    };
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [open, align, anchorRef]);

  if (!open) return null;
  return createPortal(
    <div ref={ref} className={className} role={role} style={style}>
      {children}
    </div>,
    document.body
  );
}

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
      <SortLabel field="status">Status</SortLabel>
    </div>
  );
}

function TaskRow({
  task,
  readOnly,
  currentUserId,
  menuOpen,
  statusOpen,
  onMenu,
  onStatusToggle,
  onStatus,
  onToggle,
  onEdit,
  onOpen,
  onDelete,
}) {
  const done = task.status === "DONE";
  const clickable = Boolean(onOpen);
  const stop = (e) => e.stopPropagation();
  const assignedToMe = task.assignee && task.assignee.id === currentUserId;
  const statusBtnRef = useRef(null);
  const menuBtnRef = useRef(null);

  return (
    <div
      className={`trow tcols ${done ? "done" : ""} ${clickable ? "clickable" : ""}`}
      style={{ "--row-rail": RAIL[task.priority] || "transparent" }}
      onClick={clickable ? () => onOpen(task) : undefined}
    >
      <Checkbox
        on={done}
        onClick={
          readOnly
            ? undefined
            : (e) => {
                stop(e);
                onToggle(task);
              }
        }
      />

      <div className="t-title-wrap">
        {clickable ? (
          <button
            type="button"
            className="t-title-btn"
            onClick={(e) => {
              stop(e);
              onOpen(task);
            }}
          >
            {task.title}
          </button>
        ) : (
          <div className="t-title">{task.title}</div>
        )}
        <div className="t-meta">
          <ProjectChip project={task.project} />
          <Tag name={task.tag} />
          {task.user && task.user.id !== currentUserId && (
            <span className="t-proj">
              <Ic.user style={{ width: 12, height: 12 }} />
              by {task.user.name}
            </span>
          )}
        </div>
      </div>

      <Priority level={task.priority} withText />

      <DueDate value={task.dueDate} />

      <div className="assignee">
        {task.assignee ? (
          <>
            <Avatar name={task.assignee.name} id={task.assignee.id} me={assignedToMe} />
            <span className="nm">
              {task.assignee.name}
              {assignedToMe && " (you)"}
            </span>
          </>
        ) : (
          <span className="nm" style={{ color: "var(--ink-4)", fontStyle: "italic" }}>
            Unassigned
          </span>
        )}
      </div>

      {readOnly ? (
        <StatusPill status={task.status} />
      ) : (
        <div style={{ position: "relative" }} onClick={stop}>
          <button
            ref={statusBtnRef}
            className="pill-btn"
            aria-haspopup="menu"
            aria-expanded={statusOpen}
            onClick={(e) => {
              stop(e);
              onStatusToggle();
            }}
          >
            <StatusPill status={task.status} />
          </button>
          <FloatPop anchorRef={statusBtnRef} open={statusOpen} className="status-pop" role="menu" align="left">
            {STATUS_OPTIONS.map((o) => (
              <button
                key={o.value}
                role="menuitem"
                className={`dd-opt ${task.status === o.value ? "sel" : ""}`}
                onClick={(e) => {
                  stop(e);
                  onStatus(task, o.value);
                }}
              >
                <span>{o.label}</span>
                <Ic.check className="check" />
              </button>
            ))}
          </FloatPop>
        </div>
      )}

      {!readOnly && (
        <button
          ref={menuBtnRef}
          className="row-actions"
          aria-label="Task actions"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          onClick={(e) => {
            stop(e);
            onMenu();
          }}
        >
          <Ic.more />
        </button>
      )}
      <FloatPop anchorRef={menuBtnRef} open={!readOnly && menuOpen} className="row-menu" role="menu" align="right">
        <button className="dd-opt" role="menuitem" onClick={() => onOpen(task)}>
          <Ic.history />
          <span>Details</span>
        </button>
        <button className="dd-opt" role="menuitem" onClick={() => onEdit(task)}>
          <Ic.pencil />
          <span>Edit</span>
        </button>
        <button className="dd-opt" role="menuitem" onClick={() => onDelete(task)}>
          <Ic.trash />
          <span>Delete</span>
        </button>
      </FloatPop>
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
  onOpen,
  onDelete,
  onStatus,
  onRetry,
  onCreate,
  onClearFilters,
  currentUserId,
  hasFilters = false,
  readOnly = false,
}) {
  const [openId, setOpenId] = useState(null);
  const [statusId, setStatusId] = useState(null);

  useEffect(() => {
    if (!openId && !statusId) return;
    const fn = (e) => {
      if (!e.target.closest(".row-menu") && !e.target.closest(".row-actions")) setOpenId(null);
      if (!e.target.closest(".status-pop") && !e.target.closest(".pill-btn")) setStatusId(null);
    };
    const esc = (e) => {
      if (e.key === "Escape") {
        setOpenId(null);
        setStatusId(null);
      }
    };
    document.addEventListener("mousedown", fn);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", fn);
      document.removeEventListener("keydown", esc);
    };
  }, [openId, statusId]);

  return (
    <div className="table">
      <TableHead sort={sort} onSort={onSort} />
      {loading ? (
        Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton-row tcols" aria-busy="true">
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
          {onRetry && (
            <button className="btn" style={{ marginTop: 14 }} onClick={onRetry}>
              Try again
            </button>
          )}
        </div>
      ) : rows.length === 0 ? (
        <div className="empty">
          <div className="em-mark">
            <Ic.inbox />
          </div>
          <b>{hasFilters ? "No matching tasks" : "No tasks yet"}</b>
          <span className="em-sub">
            {hasFilters ? "Try adjusting your search or filters." : "Create your first task to get started."}
          </span>
          {hasFilters
            ? onClearFilters && (
                <button className="btn" style={{ marginTop: 14 }} onClick={onClearFilters}>
                  Clear filters
                </button>
              )
            : onCreate && (
                <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={onCreate}>
                  <Ic.plus className="ic" /> New task
                </button>
              )}
        </div>
      ) : (
        rows.map((task) => (
          <TaskRow
            key={task.id}
            task={task}
            readOnly={readOnly}
            currentUserId={currentUserId}
            menuOpen={openId === task.id}
            statusOpen={statusId === task.id}
            onMenu={() => {
              setStatusId(null);
              setOpenId(openId === task.id ? null : task.id);
            }}
            onStatusToggle={() => {
              setOpenId(null);
              setStatusId(statusId === task.id ? null : task.id);
            }}
            onStatus={(t, v) => {
              setStatusId(null);
              onStatus(t, v);
            }}
            onToggle={onToggle}
            onEdit={(t) => {
              setOpenId(null);
              onEdit(t);
            }}
            onOpen={
              onOpen
                ? (t) => {
                    setOpenId(null);
                    onOpen(t);
                  }
                : undefined
            }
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
