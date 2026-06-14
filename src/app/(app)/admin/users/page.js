"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/useAuth";
import { useAdminUsers, useUpdateUser, useDeleteUser } from "@/hooks/useUsers";
import { useDebounce } from "@/hooks/useDebounce";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import ConfirmDialog from "@/components/ConfirmDialog";
import Toast from "@/components/Toast";
import { Avatar } from "@/components/primitives";
import { Ic } from "@/components/icons";

function initialsOf(name) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function UsersPage() {
  const { data: me } = useUser();
  const router = useRouter();
  const isAdmin = me?.role === "ADMIN";

  const [searchInput, setSearchInput] = useState("");
  const search = useDebounce(searchInput);
  const searchRef = useRef(null);

  const { data: users, isLoading, isError, error } = useAdminUsers(search, isAdmin);
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();

  const [openId, setOpenId] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!openId) return;
    const fn = (e) => {
      if (!e.target.closest(".row-menu") && !e.target.closest(".row-actions")) setOpenId(null);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, [openId]);

  const changeRole = (u) =>
    updateUser.mutate(
      { id: u.id, data: { role: u.role === "ADMIN" ? "USER" : "ADMIN" } },
      { onError: (e) => setToast(e.message) }
    );

  const confirmDelete = () => {
    const target = deleting;
    setDeleting(null);
    deleteUser.mutate(target.id, { onError: (e) => setToast(e.message) });
  };

  const list = users || [];

  return (
    <div className="app">
      <Sidebar
        view={null}
        onView={() => router.push("/tasks")}
        onProject={() => router.push("/tasks")}
        user={me}
        isAdmin={isAdmin}
        adminPage="users"
      />

      <main className="main">
        <Topbar searchRef={searchRef} query={searchInput} onQuery={setSearchInput} />

        <div className="content">
          <div className="content-inner">
            <div className="page-head">
              <div>
                <h1 className="page-title">Users</h1>
                <div className="page-sub">
                  <b>{list.length}</b> {list.length === 1 ? "user" : "users"}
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
              <div className="table">
                <div className="thead ucols">
                  <span className="mono-label">User</span>
                  <span className="mono-label">Email</span>
                  <span className="mono-label">Role</span>
                  <span className="mono-label">Tasks</span>
                </div>

                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="skeleton-row ucols">
                      <div className="skeleton-bar" style={{ width: "55%" }} />
                      <div className="skeleton-bar" style={{ width: "70%" }} />
                      <div className="skeleton-bar" style={{ width: 56 }} />
                      <div className="skeleton-bar" style={{ width: 24 }} />
                    </div>
                  ))
                ) : isError ? (
                  <div className="empty">
                    <div className="em-mark">
                      <Ic.inbox />
                    </div>
                    <b>Couldn’t load users</b>
                    <span className="em-sub">{error?.message}</span>
                  </div>
                ) : list.length === 0 ? (
                  <div className="empty">
                    <div className="em-mark">
                      <Ic.inbox />
                    </div>
                    <b>No users found</b>
                    <span className="em-sub">Try a different search.</span>
                  </div>
                ) : (
                  list.map((u) => (
                    <div key={u.id} className="trow ucols">
                      <div className="assignee">
                        <Avatar member={{ initials: initialsOf(u.name) }} />
                        <span className="u-name">
                          {u.name}
                          {u.id === me?.id && <span className="u-you"> (you)</span>}
                        </span>
                      </div>
                      <span className="u-email">{u.email}</span>
                      <span className={`pill ${u.role === "ADMIN" ? "review" : "todo"}`}>
                        <span className="sd" />
                        {u.role}
                      </span>
                      <span className="u-count">{u._count.tasks}</span>

                      <button
                        className="row-actions"
                        aria-label="User actions"
                        onClick={() => setOpenId(openId === u.id ? null : u.id)}
                      >
                        <Ic.more />
                      </button>
                      {openId === u.id && (
                        <div className="row-menu">
                          <button
                            className="dd-opt"
                            onClick={() => {
                              setOpenId(null);
                              changeRole(u);
                            }}
                          >
                            {u.role === "ADMIN" ? (
                              <>
                                <Ic.user />
                                <span>Make user</span>
                              </>
                            ) : (
                              <>
                                <Ic.shield />
                                <span>Make admin</span>
                              </>
                            )}
                          </button>
                          <button
                            className="dd-opt"
                            onClick={() => {
                              setOpenId(null);
                              setDeleting(u);
                            }}
                          >
                            <Ic.trash />
                            <span>Delete</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        title="Delete user"
        message={`Delete ${deleting?.name} and all of their tasks? This can’t be undone.`}
      />
      <Toast message={toast} onClose={() => setToast(null)} />
    </div>
  );
}
