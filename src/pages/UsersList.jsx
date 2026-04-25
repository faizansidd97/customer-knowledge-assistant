import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import ConfirmDialog from "../components/ConfirmDialog";
import { useToast } from "../components/Toast";
import { deleteUser, fetchUsers } from "../features/users/userSlice";

const PAGE_SIZE = 10;

function getInitials(name = "") {
  const p = name.trim().split(" ");
  return p.length >= 2
    ? (p[0][0] + p[p.length - 1][0]).toUpperCase()
    : (name.slice(0, 2).toUpperCase() || "?");
}

export default function UsersList() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast    = useToast();
  const { list, loading, error, total, totalPages } = useSelector((s) => s.users);

  const [page,    setPage]    = useState(0);
  const [search,  setSearch]  = useState("");
  const [confirm, setConfirm] = useState(null);

  useEffect(() => {
    dispatch(fetchUsers({ page, size: PAGE_SIZE }));
  }, [dispatch, page]);

  const filtered = list.filter((u) => {
    const q = search.toLowerCase();
    return !q
      || (u.username  ?? "").toLowerCase().includes(q)
      || (u.fullname  ?? "").toLowerCase().includes(q)
      || (u.email     ?? "").toLowerCase().includes(q);
  });

  const handleDelete = async () => {
    const result = await dispatch(deleteUser(confirm.id));
    if (deleteUser.fulfilled.match(result)) {
      toast(`User "${confirm.name}" deleted.`, "success");
    } else {
      toast(result.payload ?? "Delete failed.", "error");
    }
    setConfirm(null);
  };

  return (
    <div className="page-fade">
      <div className="page-header">
        <h1 className="page-title">Users</h1>
        <p className="page-subtitle">Manage system users and their roles</p>
      </div>

      <div className="page-toolbar">
        <div className="search-bar">
          <span className="search-icon">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </span>
          <input
            type="text"
            placeholder="Search by name, username or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && <button className="clear-btn" onClick={() => setSearch("")}>×</button>}
        </div>
        <div className="spacer" />
        <Link to="/users/new" className="btn-primary">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
          </svg>
          Add User
        </Link>
      </div>

      {error && (
        <div style={{ marginBottom: 16, padding: "10px 14px", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "var(--radius-sm)", color: "#dc2626", fontFamily: "'DM Sans',sans-serif", fontSize: 14 }}>
          {error}
        </div>
      )}

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: 48, gap: 12, color: "var(--text-muted)", fontFamily: "'DM Sans',sans-serif" }}>
            <span className="spinner-violet" /> Loading users…
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>User</th>
                  <th>Job Title</th>
                  <th>Email</th>
                  <th>Role ID</th>
                  <th>Status</th>
                  <th style={{ width: 110 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: "center", padding: "40px 16px", color: "var(--text-muted)" }}>
                      {search ? "No users match your search." : "No users found."}
                    </td>
                  </tr>
                ) : (
                  filtered.map((user, i) => {
                    const displayName = user.fullname || user.username || user.name || "—";
                    return (
                      <tr key={user.id ?? i}>
                        <td style={{ color: "var(--text-muted)", width: 48 }}>
                          {page * PAGE_SIZE + i + 1}
                        </td>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div className="avatar">{getInitials(displayName)}</div>
                            <div>
                              <p style={{ fontWeight: 500, fontSize: 14, color: "var(--text-primary)", fontFamily: "'DM Sans',sans-serif" }}>
                                {displayName}
                              </p>
                              {user.username && user.fullname && (
                                <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2, fontFamily: "'DM Sans',sans-serif" }}>
                                  @{user.username}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td style={{ color: "var(--text-muted)", fontSize: 13 }}>
                          {user.jobTitle ?? "—"}
                        </td>
                        <td style={{ fontSize: 13 }}>{user.email ?? "—"}</td>
                        <td>
                          {user.roleId != null ? (
                            <span className="badge-role">ID: {user.roleId}</span>
                          ) : (user.role ? <span className="badge-role">{user.role}</span> : "—")}
                        </td>
                        <td>
                          {user.status ? (
                            <span className={`badge badge-${user.status.toLowerCase() === "active" ? "active" : "inactive"}`}>
                              {user.status}
                            </span>
                          ) : "—"}
                        </td>
                        <td>
                          <div style={{ display: "flex", gap: 6 }}>
                            <button
                              className="btn-icon"
                              title="Edit"
                              onClick={() => navigate(`/users/${user.id}/edit`)}
                            >
                              <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                                <path d="M10.5 2l2.5 2.5-8 8H2.5v-2.5l8-8z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
                              </svg>
                            </button>
                            <button
                              className="btn-icon"
                              title="Delete"
                              style={{ color: "#ef4444" }}
                              onClick={() => setConfirm({ id: user.id, name: displayName })}
                            >
                              <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                                <path d="M2 3.5h11M5 3.5V2h5v1.5M4 3.5l.8 9h6.4l.8-9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 20px", borderTop: "1px solid var(--border)" }}>
            <p style={{ fontSize: 13, color: "var(--text-muted)", fontFamily: "'DM Sans',sans-serif" }}>
              Page {page + 1} of {totalPages} — {total} total users
            </p>
            <div className="pagination">
              <button className="page-btn" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M8 3L5 6.5l3 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                const n = totalPages <= 7 ? i : Math.max(0, page - 3) + i;
                if (n >= totalPages) return null;
                return (
                  <button key={n} className={`page-btn${n === page ? " active" : ""}`} onClick={() => setPage(n)}>
                    {n + 1}
                  </button>
                );
              })}
              <button className="page-btn" disabled={page >= totalPages - 1} onClick={() => setPage((p) => p + 1)}>
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M5 3l3 3.5-3 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
            </div>
          </div>
        )}
      </div>

      {confirm && (
        <ConfirmDialog
          title="Delete User"
          message={`Are you sure you want to delete "${confirm.name}"? This action cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}
