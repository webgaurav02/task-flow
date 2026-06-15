"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useAuth";
import { useAdminTasks } from "@/hooks/useTasks";
import { useDebounce } from "@/hooks/useDebounce";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import Toolbar from "@/components/Toolbar";
import TaskTable from "@/components/TaskTable";
import Pagination from "@/components/Pagination";
import { Ic } from "@/components/icons";

export default function AdminPage() {
  const { data: user } = useUser();
  const router = useRouter();
  const isAdmin = user?.role === "ADMIN";

  const [searchInput, setSearchInput] = useState("");
  const search = useDebounce(searchInput);
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("dueDate");
  const [page, setPage] = useState(1);
  const searchRef = useRef(null);

  useEffect(() => {
    setPage(1);
  }, [search, status, sort]);

  const filters = useMemo(
    () => ({ search, status, sort, page, limit: 10 }),
    [search, status, sort, page]
  );

  const { data, isLoading, isError, error, isFetching } = useAdminTasks(filters, isAdmin);

  const tasks = data?.data || [];
  const pg = data?.pagination;
  const total = pg?.total ?? 0;
  const from = total ? (pg.page - 1) * pg.limit + 1 : 0;
  const to = pg ? Math.min(pg.page * pg.limit, total) : 0;

  return (
    <div className="app">
      <Sidebar
        view={null}
        onView={() => router.push("/tasks")}
        onProject={() => router.push("/tasks")}
        user={user}
        isAdmin={isAdmin}
        adminPage="tasks"
      />

      <main className="main">
        <Topbar searchRef={searchRef} query={searchInput} onQuery={setSearchInput} />

        <div className="content">
          <div className="content-inner">
            <div className="page-head">
              <div>
                <h1 className="page-title">All Tasks</h1>
                <div className="page-sub">
                  <b>{total}</b> tasks across all users
                </div>
              </div>
            </div>

            {!isAdmin ? (
              <div className="empty">
                <div className="em-mark">
                  <Ic.shield />
                </div>
                <b>Admins only</b>
                <span className="em-sub">You don’t have permission to view this page.</span>
              </div>
            ) : (
              <>
                <Toolbar status={status} onStatus={setStatus} sort={sort} onSort={setSort} />
                <div style={{ opacity: isFetching && !isLoading ? 0.6 : 1, transition: "opacity .15s" }}>
                  <TaskTable
                    rows={tasks}
                    loading={isLoading}
                    error={isError ? error?.message : null}
                    sort={sort}
                    onSort={setSort}
                    currentUserId={user?.id}
                    hasFilters={Boolean(search || status !== "all")}
                    onClearFilters={() => {
                      setSearchInput("");
                      setStatus("all");
                    }}
                    readOnly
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
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
