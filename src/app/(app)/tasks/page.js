"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { useUser } from "@/hooks/useAuth";
import {
  useTasks,
  useTaskStats,
  useSidebarStats,
  useProjects,
  useCreateTask,
  useUpdateTask,
  useDeleteTask,
} from "@/hooks/useTasks";
import { useDebounce } from "@/hooks/useDebounce";
import { useRealtime } from "@/hooks/useRealtime";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import StatusTabs from "@/components/StatusTabs";
import Toolbar from "@/components/Toolbar";
import TaskTable from "@/components/TaskTable";
import Pagination from "@/components/Pagination";
import TaskModal from "@/components/TaskModal";
import TaskDetail from "@/components/TaskDetail";
import ConfirmDialog from "@/components/ConfirmDialog";
import Toast from "@/components/Toast";
import { VIEW_TITLE } from "@/lib/labels";

export default function TasksPage() {
  const { data: user } = useUser();
  const { data: projects } = useProjects();
  const queryClient = useQueryClient();
  useRealtime();

  const [view, setView] = useState("all");
  const [projectId, setProjectId] = useState(null);
  const [searchInput, setSearchInput] = useState("");
  const search = useDebounce(searchInput);
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("dueDate");
  const [page, setPage] = useState(1);
  const searchRef = useRef(null);

  useEffect(() => {
    const fn = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener("keydown", fn);
    return () => document.removeEventListener("keydown", fn);
  }, []);

  useEffect(() => {
    setPage(1);
  }, [view, projectId, search, status, sort]);

  const filters = useMemo(
    () => ({ view, projectId, search, status, sort, page, limit: 12 }),
    [view, projectId, search, status, sort, page]
  );

  const { data, isLoading, isError, error, isFetching, refetch } = useTasks(filters);
  const { data: tabCounts } = useTaskStats(view, projectId);
  const { data: sidebarCounts } = useSidebarStats();

  const activeProject = projects?.find((p) => p.id === projectId);

  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [detailId, setDetailId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState(null);

  const tasks = data?.data || [];
  const pg = data?.pagination;
  const total = pg?.total ?? 0;
  const from = total ? (pg.page - 1) * pg.limit + 1 : 0;
  const to = pg ? Math.min(pg.page * pg.limit, total) : 0;
  const detailTask = tasks.find((t) => t.id === detailId) || null;
  const hasFilters = Boolean(view !== "all" || projectId || search || status !== "all");

  const openCreate = () => {
    setEditing(null);
    setFormError(null);
    setModalOpen(true);
  };
  const openEdit = (t) => {
    setEditing(t);
    setFormError(null);
    setModalOpen(true);
  };
  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
  };

  const submit = (payload, files) => {
    setFormError(null);
    const onError = (e) => setFormError(e.message);
    if (editing) {
      updateTask.mutate({ id: editing.id, data: payload }, { onSuccess: closeModal, onError });
    } else {
      createTask.mutate(payload, {
        onSuccess: async (created) => {
          if (files && files.length) {
            setUploading(true);
            const results = await Promise.allSettled(
              files.map((f) => {
                const form = new FormData();
                form.append("file", f);
                return api.post(`/tasks/${created.id}/attachments`, form);
              })
            );
            setUploading(false);
            queryClient.invalidateQueries({ queryKey: ["attachments", created.id] });
            const failed = results.filter((r) => r.status === "rejected").length;
            if (failed) {
              setToast(`Task created, but ${failed} file${failed > 1 ? "s" : ""} couldn’t be uploaded`);
            }
          }
          closeModal();
          setView("all");
          setStatus("all");
          setSearchInput("");
        },
        onError,
      });
    }
  };

  const toggle = (t) =>
    updateTask.mutate(
      { id: t.id, data: { status: t.status === "DONE" ? "TODO" : "DONE" } },
      { onError: (e) => setToast(e.message) }
    );

  const changeStatus = (t, value) => {
    if (t.status === value) return;
    updateTask.mutate({ id: t.id, data: { status: value } }, { onError: (e) => setToast(e.message) });
  };

  const confirmDelete = () => {
    const target = deleting;
    setDeleting(null);
    deleteTask.mutate(target.id, { onError: (e) => setToast(e.message) });
  };

  const clearFilters = () => {
    setSearchInput("");
    setStatus("all");
    setProjectId(null);
    setView("all");
  };

  return (
    <div className="app">
      <Sidebar
        view={view}
        onView={(vv) => {
          setView(vv);
          setProjectId(null);
        }}
        projectId={projectId}
        onProject={(pid) => {
          setProjectId(pid);
          setView("all");
        }}
        counts={sidebarCounts}
        user={user}
        isAdmin={user?.role === "ADMIN"}
      />

      <main className="main">
        <Topbar searchRef={searchRef} query={searchInput} onQuery={setSearchInput} onCreate={openCreate} />

        <div className="content">
          <div className="content-inner">
            <div className="page-head">
              <div>
                <h1 className="page-title">{activeProject ? activeProject.name : VIEW_TITLE[view]}</h1>
                <div className="page-sub">
                  <b>{total}</b> {total === 1 ? "task" : "tasks"}
                  {search ? <> matching “{search}”</> : null}
                </div>
              </div>
            </div>

            <StatusTabs value={status} onChange={setStatus} counts={tabCounts} />

            <Toolbar status={status} onStatus={setStatus} sort={sort} onSort={setSort} />

            <div style={{ opacity: isFetching && !isLoading ? 0.6 : 1, transition: "opacity .15s" }}>
              <TaskTable
                rows={tasks}
                loading={isLoading}
                error={isError ? error?.message : null}
                sort={sort}
                onSort={setSort}
                onToggle={toggle}
                onStatus={changeStatus}
                onEdit={openEdit}
                onOpen={(t) => setDetailId(t.id)}
                onDelete={setDeleting}
                onRetry={refetch}
                onCreate={openCreate}
                onClearFilters={clearFilters}
                currentUserId={user?.id}
                hasFilters={hasFilters}
              />
            </div>

            <Pagination
              page={pg?.page || 1}
              pages={pg?.totalPages || 1}
              total={total}
              from={from}
              to={to}
              onPage={setPage}
            />
          </div>
        </div>
      </main>

      <TaskModal
        open={modalOpen}
        onClose={closeModal}
        onSubmit={submit}
        task={editing}
        currentUser={user}
        submitting={createTask.isPending || updateTask.isPending || uploading}
        serverError={formError}
      />
      <TaskDetail
        task={detailTask}
        open={Boolean(detailTask)}
        onClose={() => setDetailId(null)}
        currentUser={user}
        onEdit={(t) => {
          setDetailId(null);
          openEdit(t);
        }}
        onDelete={(t) => {
          setDetailId(null);
          setDeleting(t);
        }}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        title="Delete task"
        message={`Delete “${deleting?.title}”? This can’t be undone.`}
      />
      <Toast message={toast} onClose={() => setToast(null)} />
    </div>
  );
}
