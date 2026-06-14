"use client";

import { Ic } from "./icons";

export default function Pagination({ page, pages, total, from, to, onPage }) {
  if (!total) return null;

  if (pages <= 1) {
    return (
      <div className="pager">
        <div className="pager-info">
          Showing <b>{total}</b> {total === 1 ? "task" : "tasks"}
        </div>
      </div>
    );
  }

  const list = [];
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1) list.push(i);
    else if (list[list.length - 1] !== "…") list.push("…");
  }

  return (
    <div className="pager">
      <div className="pager-info">
        <b>{from}–{to}</b> of <b>{total}</b> tasks
      </div>
      <div className="pager-ctl">
        <button className="pg arrow" disabled={page === 1} onClick={() => onPage(page - 1)} aria-label="Previous">
          <Ic.chevLeft />
        </button>
        {list.map((n, i) =>
          n === "…" ? (
            <span key={`e${i}`} className="pg-ellipsis">…</span>
          ) : (
            <button key={n} className={`pg ${n === page ? "cur" : ""}`} onClick={() => onPage(n)}>
              {n}
            </button>
          )
        )}
        <button className="pg arrow" disabled={page === pages} onClick={() => onPage(page + 1)} aria-label="Next">
          <Ic.chevRight />
        </button>
      </div>
    </div>
  );
}
