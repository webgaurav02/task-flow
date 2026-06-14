"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
import ConfirmDialog from "@/components/ConfirmDialog";
import ActivityModal from "@/components/ActivityModal";
import Toast from "@/components/Toast";
import { VIEW_TITLE } from "@/lib/labels";

export default function TasksPage() {
  const { data: user } = useUser();
  const { data: projects } = useProjects();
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
    () => ({ view, projectId, search, status, sort, page, limit: 8 }),
    [view, projectId, search, status, sort, page]
  );

  const { data, isLoading, isError, error, isFetching } = useTasks(filters);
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
  const [activity, setActivity] = useState(null);
  const [toast, setToast] = useState(null);

  const tasks = data?.data || [];
  const pg = data?.pagination;
  const total = pg?.total ?? 0;
  const from = total ? (pg.page - 1) * pg.limit + 1 : 0;
  const to = pg ? Math.min(pg.page * pg.limit, total) : 0;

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

  const submit = (payload) => {
    setFormError(null);
    const onError = (e) => setFormError(e.message);
    if (editing) {
      updateTask.mutate({ id: editing.id, data: payload }, { onSuccess: closeModal, onError });
    } else {
      createTask.mutate(payload, {
        onSuccess: () => {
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

  const confirmDelete = () => {
    const target = deleting;
    setDeleting(null);
    deleteTask.mutate(target.id, { onError: (e) => setToast(e.message) });
  };

  return (
    <div className="app">
      <Sidebar
        view={view}
        onView={(v) => {
          setView(v);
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

            <Toolbar
              status={status}
              onStatus={setStatus}
              sort={sort}
              onSort={setSort}
              onClear={() => {
                setSearchInput("");
                setStatus("all");
              }}
            />

            <div style={{ opacity: isFetching && !isLoading ? 0.6 : 1, transition: "opacity .15s" }}>
              <TaskTable
                rows={tasks}
                loading={isLoading}
                error={isError ? error?.message : null}
                sort={sort}
                onSort={setSort}
                onToggle={toggle}
                onEdit={openEdit}
                onActivity={setActivity}
                onDelete={setDeleting}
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
        submitting={createTask.isPending || updateTask.isPending}
        serverError={formError}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        title="Delete task"
        message={`Delete “${deleting?.title}”? This can’t be undone.`}
      />
      <ActivityModal task={activity} open={Boolean(activity)} onClose={() => setActivity(null)} />
      <Toast message={toast} onClose={() => setToast(null)} />
    </div>
  );
}
