"use client";

import { useEffect, useRef, useState } from "react";
import Modal from "./Modal";
import { Ic } from "./icons";
import Attachments from "./Attachments";
import { Dropdown, PriorityBars } from "./primitives";
import { useProjects, useMembers } from "@/hooks/useTasks";
import { PRIORITY_OPTIONS, STATUS_OPTIONS, PRIORITY_META } from "@/lib/labels";
import { toDateInput } from "@/lib/format";

export default function TaskModal({ open, onClose, onSubmit, task, submitting, serverError }) {
  const { data: projects = [] } = useProjects();
  const { data: members = [] } = useMembers();
  const [v, setV] = useState(null);
  const [err, setErr] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setErr("");
    setV({
      title: task?.title || "",
      priority: task?.priority || "MEDIUM",
      status: task?.status || "TODO",
      projectId: task?.projectId || task?.project?.id || "",
      assigneeId: task?.assigneeId || task?.assignee?.id || "",
      due: toDateInput(task?.dueDate),
      tag: task?.tag || "",
      description: task?.description || "",
    });
    const t = setTimeout(() => inputRef.current?.focus(), 30);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, task]);

  useEffect(() => {
    if (projects[0]) {
      setV((s) => (s && !s.projectId ? { ...s, projectId: projects[0].id } : s));
    }
  }, [projects]);

  useEffect(() => {
    if (members[0]) {
      setV((s) => (s && !s.assigneeId ? { ...s, assigneeId: members[0].id } : s));
    }
  }, [members]);

  const set = (k) => (val) => setV((s) => ({ ...s, [k]: val }));

  const submit = () => {
    if (!v.title.trim()) {
      setErr("Task name is required");
      inputRef.current?.focus();
      return;
    }
    onSubmit({
      title: v.title.trim(),
      priority: v.priority,
      status: v.status,
      projectId: v.projectId || null,
      assigneeId: v.assigneeId || null,
      dueDate: v.due || null,
      tag: v.tag.trim() || null,
      description: v.description.trim() || null,
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={task ? "Edit task" : "Create task"}
      sub={task ? "Update task details" : "Add a task to your workspace"}
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={submit} disabled={submitting}>
            <Ic.plus className="ic" />
            {task ? "Save changes" : "Create task"}
          </button>
        </>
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
                options={projects.map((p) => ({ value: p.id, label: p.name, dot: p.dot }))}
              />
            </div>
            <div className="field">
              <span className="mono-label">Assignee</span>
              <Dropdown
                value={v.assigneeId}
                onChange={set("assigneeId")}
                width={200}
                options={members.map((m) => ({ value: m.id, label: m.name }))}
              />
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <span className="mono-label">Due date</span>
              <input
                className="input"
                type="date"
                value={v.due}
                onChange={(e) => set("due")(e.target.value)}
              />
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
              <input
                className="input"
                placeholder="e.g. Design"
                value={v.tag}
                onChange={(e) => set("tag")(e.target.value)}
              />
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

          {task && <Attachments taskId={task.id} />}

          {serverError && <span className="field-err">{serverError}</span>}
        </>
      )}
    </Modal>
  );
}
