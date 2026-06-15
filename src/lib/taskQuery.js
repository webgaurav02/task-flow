import { STATUSES } from "./validation";

export const TASK_INCLUDE = {
  project: { select: { id: true, name: true, dot: true } },
  assignee: { select: { id: true, name: true } },
  user: { select: { id: true, name: true } },
};

const SORT_FIELDS = ["dueDate", "priority", "title", "status", "createdAt"];
const DEFAULT_ORDER = {
  dueDate: "asc",
  priority: "desc",
  title: "asc",
  status: "asc",
  createdAt: "desc",
};

export function dayBounds() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const tomorrow = new Date(start);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return { start, tomorrow };
}

export function viewWhere(view) {
  const { start, tomorrow } = dayBounds();
  switch (view) {
    case "today":
      return { dueDate: { gte: start, lt: tomorrow }, status: { not: "DONE" } };
    case "upcoming":
      return { dueDate: { gte: tomorrow }, status: { not: "DONE" } };
    case "priority":
      return { priority: "HIGH" };
    case "completed":
      return { status: "DONE" };
    default:
      return {};
  }
}

export function searchWhere(search) {
  if (!search) return null;
  return {
    OR: [
      { title: { contains: search, mode: "insensitive" } },
      { tag: { contains: search, mode: "insensitive" } },
      { project: { name: { contains: search, mode: "insensitive" } } },
      { assignee: { name: { contains: search, mode: "insensitive" } } },
    ],
  };
}

export function parseTaskListQuery(searchParams) {
  const view = searchParams.get("view") || "all";
  const status = searchParams.get("status");
  const projectId = searchParams.get("projectId");
  const search = searchParams.get("search")?.trim();

  const sortParam = searchParams.get("sort");
  const sort = SORT_FIELDS.includes(sortParam) ? sortParam : "dueDate";
  const orderParam = searchParams.get("order");
  const order =
    orderParam === "asc" || orderParam === "desc" ? orderParam : DEFAULT_ORDER[sort];

  const page = Math.max(1, parseInt(searchParams.get("page"), 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit"), 10) || 8));

  const and = [viewWhere(view)];
  if (status && STATUSES.includes(status)) and.push({ status });
  if (projectId) and.push({ projectId });
  const search$ = searchWhere(search);
  if (search$) and.push(search$);

  const where = { AND: and };
  const orderBy =
    sort === "dueDate" ? { dueDate: { sort: order, nulls: "last" } } : { [sort]: order };

  return { where, orderBy, page, limit, skip: (page - 1) * limit };
}
