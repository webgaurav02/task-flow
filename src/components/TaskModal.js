"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Modal from "./Modal";
import { Ic } from "./icons";
import Attachments from "./Attachments";
import { Dropdown, PriorityBars } from "./primitives";
import { useProjects, useAssignableUsers } from "@/hooks/useTasks";
import { PRIORITY_OPTIONS, STATUS_OPTIONS, PRIORITY_META } from "@/lib/labels";
import { toDateInput } from "@/lib/format";

const MAX_SIZE = 5 * 1024 * 1024;

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default function TaskModal({ open, onClose, onSubmit, task, currentUser, submitting, serverError }) {
  const { data: projects = [] } = useProjects();
  const { data: users = [] } = useAssignableUsers();
  const [v, setV] = useState(null);
  const [err, setErr] = useState("");
  const [staged, setStaged] = useState([]);
  const [fileErr, setFileErr] = useState("");
  const inputRef = useRef(null);
  const fileRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setErr("");
    setFileErr("");
    setStaged([]);
    setV({
      title: task?.title || "",
      priority: task?.priority || "MEDIUM",
      status: task?.status || "TODO",
      projectId: task?.projectId || task?.project?.id || "",
      assigneeId: task?.assigneeId || task?.assignee?.id || (task ? "" : currentUser?.id) || "",
      due: toDateInput(task?.dueDate),
      tag: task?.tag || "",
      description: task?.description || "",
    });
    const t = setTimeout(() => inputRef.current?.focus(), 30);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, task]);

  useEffect(() => {
    if (projects[0]) setV((s) => (s && !s.projectId ? { ...s, projectId: projects[0].id } : s));
  }, [projects]);

  useEffect(() => {
    if (task || !currentUser?.id) return;
    setV((s) => (s && !s.assigneeId ? { ...s, assigneeId: currentUser.id } : s));
  }, [currentUser, task]);

  const assigneeOptions = useMemo(() => {
    const sorted = [...users].sort((a, b) => {
      if (currentUser) {
        if (a.id === currentUser.id) return -1;
        if (b.id === currentUser.id) return 1;
      }
      return a.name.localeCompare(b.name);
    });
    return sorted.map((u) => ({
      value: u.id,
      label: currentUser && u.id === currentUser.id ? `${u.name} (you)` : u.name,
    }));
  }, [users, currentUser]);

  const set = (k) => (val) => setV((s) => ({ ...s, [k]: val }));

  const addStaged = (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    setFileErr("");
    for (const f of files) {
      if (f.size > MAX_SIZE) {
        setFileErr(`${f.name} exceeds the 5 MB limit`);
        continue;
      }
      setStaged((s) => [...s, f]);
    }
  };

  const submit = () => {
    if (!v.title.trim()) {
      setErr("Task name is required");
      inputRef.current?.focus();
      return;
    }
    onSubmit(
      {
        title: v.title.trim(),
        priority: v.priority,
        status: v.status,
        projectId: v.projectId || null,
        assigneeId: v.assigneeId || null,
        dueDate: v.due || null,
        tag: v.tag.trim() || null,
        description: v.description.trim() || null,
      },
      staged
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={task ? "Edit task" : "Create task"}
      sub={task ? "Update task details" : "Add a task to your workspace"}
      footer={
        <div className="modal-foot-inner" style={{ display: "flex", gap: 9, flex: 1, justifyContent: "flex-end" }}>
          <button className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={submit} disabled={submitting}>
            <Ic.plus className="ic" />
            {task ? "Save changes" : "Create task"}
          </button>
        </div>
      }
    >
      {v && (
        <>
          <div className="field">
            <span className="mono-label">Task name</span>
            <input
              ref={inputRef}
              className={`input ${err ? "err" : ""}`}
              placeholder="e.g. Refine dashboard empty states"
              value={v.title}
              onChange={(e) => set("title")(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") submit();
              }}
            />
            {err && <span className="field-err">{err}</span>}
          </div>

          <div className="field">
            <span className="mono-label">Priority</span>
            <div className="seg">
              {PRIORITY_OPTIONS.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  className={v.priority === p.value ? "on" : ""}
                  onClick={() => set("priority")(p.value)}
                >
                  <PriorityBars level={p.value} />
                  {PRIORITY_META[p.value].label}
                </button>
              ))}
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <span className="mono-label">Project</span>
              <Dropdown
                value={v.projectId}
                onChange={set("projectId")}
                width={220}
                options={projects.map((p) => ({ value: p.id, label: p.name, dot: p.dot, catSeed: p.name }))}
              />
            </div>
            <div className="field">
              <span className="mono-label">Assignee</span>
              <Dropdown value={v.assigneeId} onChange={set("assigneeId")} width={200} options={assigneeOptions} />
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <span className="mono-label">Due date</span>
              <input className="input" type="date" value={v.due} onChange={(e) => set("due")(e.target.value)} />
            </div>
            <div className="field">
              <span className="mono-label">Status</span>
              <Dropdown
                value={v.status}
                onChange={set("status")}
                width={200}
                options={STATUS_OPTIONS.map((s) => ({ value: s.value, label: s.label }))}
              />
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <span className="mono-label">Tag</span>
              <input className="input" placeholder="e.g. Design" value={v.tag} onChange={(e) => set("tag")(e.target.value)} />
            </div>
            <div className="field" />
          </div>

          <div className="field">
            <span className="mono-label">Description</span>
            <textarea
              className="textarea"
              placeholder="Add more detail (optional)"
              value={v.description}
              onChange={(e) => set("description")(e.target.value)}
            />
          </div>

          {task ? (
            <Attachments
              taskId={task.id}
              readOnly={Boolean(task.user && currentUser && task.user.id !== currentUser.id)}
            />
          ) : (
            <div className="field">
              <span className="mono-label">Attachments</span>
              <div className="attach-list">
                {staged.length === 0 ? (
                  <div className="attach-empty">No files yet</div>
                ) : (
                  staged.map((f, i) => (
                    <div key={i} className="attach-row">
                      <Ic.paperclip className="ic" />
                      <span className="attach-name">{f.name}</span>
                      <span className="attach-size">{formatSize(f.size)}</span>
                      <button
                        type="button"
                        className="attach-del"
                        aria-label={`Remove ${f.name}`}
                        onClick={() => setStaged((s) => s.filter((_, j) => j !== i))}
                      >
                        <Ic.x />
                      </button>
                    </div>
                  ))
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                hidden
                onChange={addStaged}
                accept="image/*,.pdf,.txt,.csv,.doc,.docx,.xls,.xlsx"
              />
              <div>
                <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
                  <Ic.upload className="ic" />
                  Add file
                </button>
              </div>
              {fileErr && <span className="field-err">{fileErr}</span>}
            </div>
          )}

          {(task?.user || currentUser) && (
            <p style={{ margin: 0, fontSize: 12, color: "var(--ink-3)" }}>
              {task?.user
                ? `Owner: ${task.user.name}${currentUser && task.user.id === currentUser.id ? " (you)" : ""}`
                : `Owner: ${currentUser.name} (you)`}
            </p>
          )}

          {serverError && <span className="field-err">{serverError}</span>}
        </>
      )}
    </Modal>
  );
}
