"use client";

import { useRef, useState } from "react";
import { Ic } from "./icons";
import { useAttachments, useUploadAttachment, useDeleteAttachment } from "@/hooks/useTasks";

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default function Attachments({ taskId, readOnly = false }) {
  const { data: items = [], isLoading } = useAttachments(taskId, Boolean(taskId));
  const upload = useUploadAttachment(taskId);
  const remove = useDeleteAttachment(taskId);
  const inputRef = useRef(null);
  const [error, setError] = useState(null);

  const onPick = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    upload.mutate(file, { onError: (err) => setError(err.message) });
  };

  return (
    <div className="field">
      <span className="mono-label">Attachments</span>
      <div className="attach-list">
        {isLoading ? (
          <div className="attach-empty">Loading…</div>
        ) : items.length === 0 ? (
          <div className="attach-empty">No files yet</div>
        ) : (
          items.map((a) => (
            <div key={a.id} className="attach-row">
              <Ic.paperclip className="ic" />
              <a
                href={`/api/tasks/${taskId}/attachments/${a.id}`}
                target="_blank"
                rel="noreferrer"
                className="attach-name"
              >
                {a.filename}
              </a>
              <span className="attach-size">{formatSize(a.size)}</span>
              {!readOnly && (
                <button
                  type="button"
                  className="attach-del"
                  aria-label={`Remove ${a.filename}`}
                  onClick={() => remove.mutate(a.id)}
                >
                  <Ic.x />
                </button>
              )}
            </div>
          ))
        )}
      </div>
      {!readOnly && (
        <>
          <input
            ref={inputRef}
            type="file"
            hidden
            onChange={onPick}
            accept="image/*,.pdf,.txt,.csv,.doc,.docx,.xls,.xlsx"
          />
          <div>
            <button
              type="button"
              className="btn"
              onClick={() => inputRef.current?.click()}
              disabled={upload.isPending}
            >
              <Ic.upload className="ic" />
              {upload.isPending ? "Uploading…" : "Add file"}
            </button>
          </div>
          {error && <span className="field-err">{error}</span>}
        </>
      )}
    </div>
  );
}
