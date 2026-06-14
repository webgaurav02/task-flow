"use client";

import Modal from "./Modal";
import { Ic } from "./icons";
import { useTaskActivity } from "@/hooks/useTasks";
import { formatDateTime } from "@/lib/format";

const ACTION_LABELS = {
  created: "Created",
  updated: "Updated",
  completed: "Marked as done",
  reopened: "Reopened",
};

export default function ActivityModal({ task, open, onClose }) {
  const { data: activities, isLoading } = useTaskActivity(task?.id, open && !!task);

  return (
    <Modal open={open} onClose={onClose} narrow title="Activity history" sub={task?.title}>
      {isLoading ? (
        <p>Loading…</p>
      ) : !activities?.length ? (
        <p>No activity recorded yet.</p>
      ) : (
        <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 14 }}>
          {activities.map((e) => (
            <li key={e.id} style={{ display: "flex", gap: 12 }}>
              <span
                style={{
                  marginTop: 2,
                  width: 26,
                  height: 26,
                  flex: "0 0 auto",
                  display: "grid",
                  placeItems: "center",
                  borderRadius: "50%",
                  background: "var(--paper-2)",
                  border: "1px solid var(--line-2)",
                  color: "var(--ink-3)",
                }}
              >
                <Ic.history />
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 600 }}>
                  {ACTION_LABELS[e.action] || e.action}
                </div>
                {e.detail && <div style={{ fontSize: 13, color: "var(--ink-2)" }}>{e.detail}</div>}
                <div style={{ fontSize: 11, color: "var(--ink-3)", marginTop: 2 }}>
                  {formatDateTime(e.createdAt)}
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </Modal>
  );
}
