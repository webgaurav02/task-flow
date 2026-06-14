import { describe, it, expect } from "vitest";
import { parseTaskListQuery, viewWhere } from "./taskQuery";

const parse = (qs) => parseTaskListQuery(new URLSearchParams(qs));

describe("parseTaskListQuery", () => {
  it("applies sensible defaults", () => {
    const result = parse("");
    expect(result.page).toBe(1);
    expect(result.skip).toBe(0);
    expect(result.limit).toBe(8);
    expect(result.orderBy).toEqual({ dueDate: { sort: "asc", nulls: "last" } });
    expect(result.where).toEqual({ AND: [{}] });
  });

  it("adds a valid status filter and ignores invalid ones", () => {
    expect(parse("status=DONE").where.AND).toContainEqual({ status: "DONE" });
    expect(parse("status=NONSENSE").where.AND).toEqual([{}]);
  });

  it("builds a case-insensitive search across title, tag, project and assignee", () => {
    const and = parse("search=report").where.AND;
    const or = and.find((clause) => clause.OR)?.OR;
    expect(or).toEqual([
      { title: { contains: "report", mode: "insensitive" } },
      { tag: { contains: "report", mode: "insensitive" } },
      { project: { name: { contains: "report", mode: "insensitive" } } },
      { assignee: { name: { contains: "report", mode: "insensitive" } } },
    ]);
  });

  it("sorts by name and status when requested", () => {
    expect(parse("sort=title").orderBy).toEqual({ title: "asc" });
    expect(parse("sort=status").orderBy).toEqual({ status: "asc" });
  });

  it("computes skip from the page and clamps an oversized limit", () => {
    const result = parse("page=3&limit=999");
    expect(result.limit).toBe(50);
    expect(result.skip).toBe(100);
  });
});

describe("viewWhere", () => {
  it("scopes the upcoming view to future, unfinished tasks", () => {
    const where = viewWhere("upcoming");
    expect(where.status).toEqual({ not: "DONE" });
    expect(where.dueDate.gte).toBeInstanceOf(Date);
  });

  it("scopes the completed view to done tasks", () => {
    expect(viewWhere("completed")).toEqual({ status: "DONE" });
  });

  it("returns no constraint for the default view", () => {
    expect(viewWhere("all")).toEqual({});
  });
});
