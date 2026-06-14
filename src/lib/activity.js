const LABELS = {
  title: "Title",
  description: "Description",
  status: "Status",
  priority: "Priority",
  dueDate: "Due date",
};

function display(field, value) {
  if (value === null || value === undefined || value === "") return "empty";
  if (field === "dueDate") return new Date(value).toISOString().slice(0, 10);
  return String(value);
}

function sameValue(field, before, after) {
  if (field === "dueDate") {
    const a = before ? new Date(before).getTime() : null;
    const b = after ? new Date(after).getTime() : null;
    return a === b;
  }
  return before === after;
}

export function buildChangeDetail(before, updates) {
  const parts = [];
  for (const field of Object.keys(LABELS)) {
    if (!(field in updates)) continue;
    if (sameValue(field, before[field], updates[field])) continue;
    parts.push(`${LABELS[field]}: ${display(field, before[field])} → ${display(field, updates[field])}`);
  }
  return parts;
}
