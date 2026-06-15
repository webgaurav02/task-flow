"use client";

import { Dropdown } from "./primitives";
import { STATUS_FILTER_OPTIONS, SORT_OPTIONS } from "@/lib/labels";

export default function Toolbar({ status, onStatus, sort, onSort }) {
  return (
    <div className="toolbar">
      <Dropdown label="Status" value={status} onChange={onStatus} options={STATUS_FILTER_OPTIONS} />
      <Dropdown label="Sort" value={sort} onChange={onSort} options={SORT_OPTIONS} />
    </div>
  );
}
