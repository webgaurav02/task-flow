export const STATUS_META = {
  TODO: { label: "To Do", cls: "todo" },
  IN_PROGRESS: { label: "In Progress", cls: "prog" },
  IN_REVIEW: { label: "In Review", cls: "review" },
  DONE: { label: "Done", cls: "done" },
};

export const PRIORITY_META = {
  LOW: { label: "Low", cls: "low" },
  MEDIUM: { label: "Med", cls: "medium" },
  HIGH: { label: "High", cls: "high" },
};

export const STATUS_OPTIONS = [
  { value: "TODO", label: "To Do" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "IN_REVIEW", label: "In Review" },
  { value: "DONE", label: "Done" },
];

export const PRIORITY_OPTIONS = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
];

export const STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All Statuses" },
  { sep: true },
  ...STATUS_OPTIONS,
];

export const SORT_OPTIONS = [
  { value: "dueDate", label: "Due Date" },
  { value: "priority", label: "Priority" },
  { value: "title", label: "Name (A–Z)" },
  { value: "status", label: "Status" },
];

export const TABS = [
  { id: "all", label: "All" },
  { id: "TODO", label: "To Do" },
  { id: "IN_PROGRESS", label: "In Progress" },
  { id: "IN_REVIEW", label: "In Review" },
  { id: "DONE", label: "Done" },
];

export const TAB_COUNT_KEY = {
  all: "all",
  TODO: "TODO",
  IN_PROGRESS: "IN_PROGRESS",
  IN_REVIEW: "IN_REVIEW",
  DONE: "DONE",
};

export const VIEW_TITLE = {
  all: "My Tasks",
  assigned: "Assigned to me",
  today: "Today",
  upcoming: "Upcoming",
  priority: "High Priority",
  completed: "Completed",
};
