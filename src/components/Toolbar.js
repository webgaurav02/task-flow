"use client";

import { Dropdown } from "./primitives";
import { Ic } from "./icons";
import { STATUS_FILTER_OPTIONS, SORT_OPTIONS } from "@/lib/labels";

export default function Toolbar({ status, onStatus, sort, onSort, onClear }) {
  return (
    <div className="toolbar">
      <Dropdown label="Status" value={status} onChange={onStatus} options={STATUS_FILTER_OPTIONS} />
      <Dropdown label="Sort" value={sort} onChange={onSort} options={SORT_OPTIONS} />
      <div className="toolbar-spacer" />
      <button className="btn" onClick={onClear}>
        <Ic.filter className="ic" />
        Clear
      </button>
    </div>
  );
}
