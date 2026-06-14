import { describe, it, expect } from "vitest";
import { buildChangeDetail } from "./activity";

describe("buildChangeDetail", () => {
  it("describes the fields that changed", () => {
    const before = { title: "A", status: "TODO", priority: "LOW", description: null, dueDate: null };
    const parts = buildChangeDetail(before, { status: "DONE", priority: "HIGH" });
    expect(parts).toContain("Status: TODO → DONE");
    expect(parts).toContain("Priority: LOW → HIGH");
  });

  it("ignores fields that did not change", () => {
    const before = { title: "A", status: "TODO" };
    expect(buildChangeDetail(before, { status: "TODO" })).toHaveLength(0);
  });

  it("compares due dates by value, not reference", () => {
    const before = { dueDate: "2026-06-20T00:00:00.000Z" };
    expect(
      buildChangeDetail(before, { dueDate: new Date("2026-06-20T00:00:00.000Z") })
    ).toHaveLength(0);
    expect(
      buildChangeDetail(before, { dueDate: new Date("2026-07-01T00:00:00.000Z") })
    ).toHaveLength(1);
  });
});
