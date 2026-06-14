export function formatDateTime(value) {
  return new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function toDateInput(value) {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 10);
}

export function dueMeta(value) {
  if (!value) return null;
  const due = new Date(value);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dueDay = new Date(due);
  dueDay.setHours(0, 0, 0, 0);
  const days = Math.round((dueDay - today) / 86400000);
  const fmt = due.toLocaleDateString("en-US", { month: "short", day: "numeric" });

  if (days < 0) return { cls: "over", label: days === -1 ? "Yesterday" : fmt, days };
  if (days === 0) return { cls: "soon", label: "Today", days };
  if (days === 1) return { cls: "soon", label: "Tomorrow", days };
  return { cls: "", label: fmt, days };
}
