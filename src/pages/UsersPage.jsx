import { useCallback, useEffect, useRef, useState } from "react";
import { useToast } from "../components/Toast";

/* ─── Mock data ─────────────────────────────────────────────────────────── */
const MOCK_USERS = [
  { id: 1,  fullName: "Alice Mercer",    email: "alice@company.io",   role: "Admin",     designation: "Engineering Lead",    projects: ["Atlas","Helios","Nova"],   status: "active"   },
  { id: 2,  fullName: "Ben Okafor",      email: "ben@company.io",     role: "Developer", designation: "Senior Engineer",     projects: ["Atlas","Orion"],           status: "active"   },
  { id: 3,  fullName: "Clara Sun",       email: "clara@company.io",   role: "Manager",   designation: "Product Manager",     projects: ["Helios","Vega"],           status: "active"   },
  { id: 4,  fullName: "Daniel Reyes",    email: "daniel@company.io",  role: "Developer", designation: "Frontend Engineer",   projects: ["Nova"],                    status: "inactive" },
  { id: 5,  fullName: "Eva Fischer",     email: "eva@company.io",     role: "Viewer",    designation: "Data Analyst",        projects: ["Atlas","Helios","Orion"],  status: "active"   },
  { id: 6,  fullName: "Farrukh Tashev",  email: "farrukh@company.io", role: "Developer", designation: "Backend Engineer",    projects: ["Orion","Vega"],            status: "active"   },
  { id: 7,  fullName: "Grace Kim",       email: "grace@company.io",   role: "Manager",   designation: "Scrum Master",        projects: ["Atlas"],                   status: "inactive" },
  { id: 8,  fullName: "Hiro Tanaka",     email: "hiro@company.io",    role: "Developer", designation: "Full-Stack Engineer", projects: ["Nova","Helios"],           status: "active"   },
  { id: 9,  fullName: "Isla Novak",      email: "isla@company.io",    role: "Viewer",    designation: "UX Researcher",       projects: ["Vega","Atlas"],            status: "active"   },
  { id: 10, fullName: "Jake Müller",     email: "jake@company.io",    role: "Developer", designation: "DevOps Engineer",     projects: ["Orion"],                   status: "active"   },
  { id: 11, fullName: "Kira Osei",       email: "kira@company.io",    role: "Admin",     designation: "CTO",                 projects: ["Atlas","Nova","Helios","Vega","Orion"], status: "active" },
  { id: 12, fullName: "Luca Bianchi",    email: "luca@company.io",    role: "Developer", designation: "Mobile Engineer",     projects: ["Nova"],                    status: "inactive" },
  { id: 13, fullName: "Maya Patel",      email: "maya@company.io",    role: "Manager",   designation: "Operations Manager",  projects: ["Atlas","Orion"],           status: "active"   },
  { id: 14, fullName: "Noah Williams",   email: "noah@company.io",    role: "Viewer",    designation: "Business Analyst",    projects: ["Helios"],                  status: "active"   },
  { id: 15, fullName: "Olivia Hart",     email: "olivia@company.io",  role: "Developer", designation: "QA Engineer",         projects: ["Atlas","Vega"],            status: "active"   },
];

const ALL_PROJECTS = ["Atlas", "Helios", "Nova", "Orion", "Vega"];
const ROLES        = ["Admin", "Manager", "Developer", "Viewer"];
const PAGE_SIZE    = 10;

/* ─── Helpers ───────────────────────────────────────────────────────────── */
function getInitials(name) {
  if (!name) return "U";
  const p = name.trim().split(" ");
  return p.length >= 2
    ? (p[0][0] + p[p.length - 1][0]).toUpperCase()
    : p[0].slice(0, 2).toUpperCase();
}

function Avatar({ name }) {
  return (
    <div className="avatar">{getInitials(name)}</div>
  );
}

/* ─── Icons ─────────────────────────────────────────────────────────────── */
function IconEye() {
  return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" stroke="currentColor" strokeWidth="1.4"/><circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.4"/></svg>;
}
function IconEdit() {
  return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M11 2l3 3-9 9H2v-3l9-9z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/></svg>;
}
function IconPower() {
  return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 2v5M5.17 4.17a5 5 0 100 7.66" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>;
}
function IconTrash() {
  return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 4h12M5 4V2h6v2M6 7v5M10 7v5M3 4l1 9h8l1-9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
function IconClose() {
  return <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>;
}
function IconChevron() {
  return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 5l4 4 4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
function IconFilter() {
  return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 4h12M4 8h8M6 12h4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>;
}
function IconPlus() {
  return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>;
}
function IconWarning() {
  return <svg width="32" height="32" viewBox="0 0 32 32" fill="none"><path d="M16 4L2 28h28L16 4z" stroke="#d97706" strokeWidth="1.8" strokeLinejoin="round"/><path d="M16 13v6M16 22v1" stroke="#d97706" strokeWidth="2" strokeLinecap="round"/></svg>;
}
function IconPrev() {
  return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M9 3L5 7l4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
function IconNext() {
  return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M5 3l4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

/* ─── Multi-select Projects ─────────────────────────────────────────────── */
function MultiSelectProjects({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function h(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const toggle = (p) => {
    onChange(value.includes(p) ? value.filter((x) => x !== p) : [...value, p]);
  };

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <div
        className={`multi-select-trigger${open ? " open" : ""}`}
        onClick={() => setOpen((v) => !v)}
      >
        {value.length === 0 ? (
          <span className="placeholder">Select projects…</span>
        ) : (
          value.map((p) => (
            <span key={p} className="pill">
              {p}
              <button onClick={(e) => { e.stopPropagation(); toggle(p); }}>×</button>
            </span>
          ))
        )}
      </div>
      {open && (
        <div className="filter-panel" style={{ top: "calc(100% + 4px)", left: 0, right: 0, minWidth: "unset" }}>
          {ALL_PROJECTS.map((p) => (
            <div key={p} className={`filter-option${value.includes(p) ? " selected" : ""}`} onClick={() => toggle(p)}>
              <span style={{ marginRight: 8 }}>{value.includes(p) ? "✓" : " "}</span>{p}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Filter Dropdown ───────────────────────────────────────────────────── */
function FilterDropdown({ filters, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function h(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const activeCount = (filters.status !== "All" ? 1 : 0) + (filters.role !== "All" ? 1 : 0);

  return (
    <div ref={ref} className="filter-dropdown">
      <button className="btn-secondary" style={{ gap: 6 }} onClick={() => setOpen((v) => !v)}>
        <IconFilter />
        Filter
        {activeCount > 0 && (
          <span style={{ background: "var(--violet-500)", color: "white", borderRadius: "999px", fontSize: "11px", padding: "1px 6px", marginLeft: 2 }}>
            {activeCount}
          </span>
        )}
        <IconChevron />
      </button>
      {open && (
        <div className="filter-panel" style={{ minWidth: 200 }}>
          <p style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "'DM Sans',sans-serif", textTransform: "uppercase", letterSpacing: "0.05em", padding: "4px 12px 6px" }}>Status</p>
          {["All", "Active", "Inactive"].map((s) => (
            <div key={s} className={`filter-option${filters.status === s ? " selected" : ""}`} onClick={() => onChange({ ...filters, status: s })}>
              {s}
            </div>
          ))}
          <div style={{ height: 1, background: "var(--border)", margin: "6px 0" }} />
          <p style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "'DM Sans',sans-serif", textTransform: "uppercase", letterSpacing: "0.05em", padding: "4px 12px 6px" }}>Role</p>
          {["All", ...ROLES].map((r) => (
            <div key={r} className={`filter-option${filters.role === r ? " selected" : ""}`} onClick={() => onChange({ ...filters, role: r })}>
              {r}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── User Form Modal ───────────────────────────────────────────────────── */
function UserModal({ user, onClose, onSave }) {
  const isEdit = !!user;
  const [form, setForm] = useState({
    fullName:    user?.fullName    || "",
    email:       user?.email       || "",
    role:        user?.role        || "",
    designation: user?.designation || "",
    projects:    user?.projects    || [],
    status:      user?.status      ?? "active",
  });
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2)
      e.fullName = "Full name must be at least 2 characters";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = "Please enter a valid email address";
    if (!form.role)
      e.role = "Please select a role";
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    onSave({ ...form });
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div className="modal-header">
          <h2>{isEdit ? "Edit User" : "Add New User"}</h2>
          <button className="btn-icon" onClick={onClose}><IconClose /></button>
        </div>

        <div className="form-grid-2">
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input className={`form-input${errors.fullName ? " error" : ""}`} value={form.fullName} onChange={(e) => set("fullName", e.target.value)} placeholder="Jane Doe" />
            {errors.fullName && <p className="form-error">{errors.fullName}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Email *</label>
            <input className={`form-input${errors.email ? " error" : ""}`} type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="jane@company.io" />
            {errors.email && <p className="form-error">{errors.email}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Role *</label>
            <select className={`form-select${errors.role ? " error" : ""}`} value={form.role} onChange={(e) => set("role", e.target.value)}>
              <option value="">Select role…</option>
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
            {errors.role && <p className="form-error">{errors.role}</p>}
          </div>
          <div className="form-group" style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
            <label className="form-label">Status</label>
            <div
              className="toggle-wrapper"
              onClick={() => set("status", form.status === "active" ? "inactive" : "active")}
            >
              <div className={`toggle-track${form.status === "active" ? " on" : ""}`}>
                <div className="toggle-thumb" />
              </div>
              <span className="toggle-label">{form.status === "active" ? "Active" : "Inactive"}</span>
            </div>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Designation</label>
          <input className="form-input" value={form.designation} onChange={(e) => set("designation", e.target.value)} placeholder="e.g. Senior Engineer" />
        </div>

        <div className="form-group">
          <label className="form-label">Projects</label>
          <MultiSelectProjects value={form.projects} onChange={(v) => set("projects", v)} />
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={handleSubmit}>
            {isEdit ? "Save Changes" : "Save User"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Delete Confirm Modal ──────────────────────────────────────────────── */
function DeleteModal({ user, onClose, onConfirm }) {
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box-sm" style={{ textAlign: "center", padding: "32px 28px" }}>
        <div style={{ marginBottom: 16 }}><IconWarning /></div>
        <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 18, fontWeight: 700, color: "var(--text-primary)", marginBottom: 10 }}>Delete User</h2>
        <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: "var(--text-muted)", lineHeight: 1.6 }}>
          Are you sure you want to delete <strong style={{ color: "var(--text-primary)" }}>{user.fullName}</strong>? This action cannot be undone.
        </p>
        <div style={{ display: "flex", justifyContent: "center", gap: 10, marginTop: 24 }}>
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-danger" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}

/* ─── View Modal ─────────────────────────────────────────────────────────── */
function ViewModal({ user, onClose }) {
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box-sm" style={{ minWidth: 360 }}>
        <div className="modal-header">
          <h2>User Details</h2>
          <button className="btn-icon" onClick={onClose}><IconClose /></button>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
          <div className="avatar" style={{ width: 52, height: 52, fontSize: 18 }}>{getInitials(user.fullName)}</div>
          <div>
            <p style={{ fontFamily: "'Syne',sans-serif", fontSize: 16, fontWeight: 700, color: "var(--text-primary)" }}>{user.fullName}</p>
            <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: "var(--text-muted)" }}>{user.email}</p>
          </div>
        </div>
        {[
          ["Role", <span className="badge-role">{user.role}</span>],
          ["Designation", user.designation || "—"],
          ["Status", <span className={`badge badge-${user.status}`}>{user.status}</span>],
          ["Projects", user.projects.length ? user.projects.join(", ") : "None"],
        ].map(([label, val]) => (
          <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--border)", fontFamily: "'DM Sans',sans-serif", fontSize: 14 }}>
            <span style={{ color: "var(--text-muted)" }}>{label}</span>
            <span style={{ color: "var(--text-primary)" }}>{val}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Main Page ─────────────────────────────────────────────────────────── */
export default function UsersPage() {
  const toast = useToast();
  const [users, setUsers] = useState(MOCK_USERS);
  const [searchRaw, setSearchRaw] = useState("");
  const [search, setSearch]       = useState("");
  const [filters, setFilters]     = useState({ status: "All", role: "All" });
  const [page, setPage]           = useState(1);
  const [modal, setModal]         = useState(null); // null | { type: "add"|"edit"|"delete"|"view", user? }
  const searchRef = useRef(null);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => { setSearch(searchRaw); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [searchRaw]);

  // Filtered list
  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    const matchQ = !q || u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    const matchStatus = filters.status === "All" || u.status === filters.status.toLowerCase();
    const matchRole   = filters.role   === "All" || u.role   === filters.role;
    return matchQ && matchStatus && matchRole;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const closeModal = useCallback(() => setModal(null), []);

  const handleAdd = (form) => {
    const newUser = { id: Date.now(), ...form };
    setUsers((prev) => [newUser, ...prev]);
    closeModal();
    toast("User added successfully", "success");
  };

  const handleEdit = (form) => {
    setUsers((prev) => prev.map((u) => u.id === modal.user.id ? { ...u, ...form } : u));
    closeModal();
    toast("User updated", "success");
  };

  const handleDelete = () => {
    setUsers((prev) => prev.filter((u) => u.id !== modal.user.id));
    closeModal();
    toast("User deleted", "success");
  };

  const handleToggleStatus = (user) => {
    const next = user.status === "active" ? "inactive" : "active";
    setUsers((prev) => prev.map((u) => u.id === user.id ? { ...u, status: next } : u));
    toast(`User ${next === "active" ? "activated" : "deactivated"}`, "info");
  };

  return (
    <div className="page-fade">
      {/* Header */}
      <div className="page-header">
        <h1 className="page-title">Users</h1>
        <p className="page-subtitle">Manage team members and permissions</p>
      </div>

      {/* Toolbar */}
      <div className="page-toolbar">
        <div className="search-bar">
          <span className="search-icon">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </span>
          <input
            ref={searchRef}
            type="text"
            placeholder="Search users…"
            value={searchRaw}
            onChange={(e) => setSearchRaw(e.target.value)}
          />
          {searchRaw && (
            <button className="clear-btn" onClick={() => setSearchRaw("")}>×</button>
          )}
        </div>
        <FilterDropdown filters={filters} onChange={(f) => { setFilters(f); setPage(1); }} />
        <div className="spacer" />
        <button className="btn-primary" onClick={() => setModal({ type: "add" })}>
          <IconPlus /> Add User
        </button>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: 40 }}></th>
                <th>Full Name</th>
                <th>Role</th>
                <th>Designation</th>
                <th>Projects</th>
                <th>Status</th>
                <th style={{ width: 160 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: "40px 16px", color: "var(--text-muted)" }}>
                    No users found
                  </td>
                </tr>
              ) : (
                paginated.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <input type="checkbox" style={{ accentColor: "var(--violet-500)", width: 15, height: 15 }} />
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <Avatar name={u.fullName} />
                        <div>
                          <p style={{ fontWeight: 500, color: "var(--text-primary)", fontFamily: "'DM Sans',sans-serif", fontSize: 14 }}>{u.fullName}</p>
                          <p style={{ fontSize: 12, color: "var(--text-muted)", fontFamily: "'DM Sans',sans-serif", marginTop: 2 }}>{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td><span className="badge-role">{u.role}</span></td>
                    <td style={{ color: "var(--text-muted)" }}>{u.designation}</td>
                    <td>
                      <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                        {u.projects.slice(0, 2).map((p) => (
                          <span key={p} className="pill">{p}</span>
                        ))}
                        {u.projects.length > 2 && (
                          <span className="pill">+{u.projects.length - 2}</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className={`badge badge-${u.status}`}>{u.status}</span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 4 }}>
                        <button className="btn-icon" title="View" onClick={() => setModal({ type: "view", user: u })}><IconEye /></button>
                        <button className="btn-icon" title="Edit" onClick={() => setModal({ type: "edit", user: u })}><IconEdit /></button>
                        <button className="btn-icon" title={u.status === "active" ? "Deactivate" : "Activate"} onClick={() => handleToggleStatus(u)}><IconPower /></button>
                        <button className="btn-icon" title="Delete" style={{ color: "#ef4444" }} onClick={() => setModal({ type: "delete", user: u })}><IconTrash /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 20px", borderTop: "1px solid var(--border)" }}>
          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: "var(--text-muted)" }}>
            {filtered.length === 0
              ? "No users"
              : `Showing ${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, filtered.length)} of ${filtered.length} users`}
          </p>
          <div className="pagination">
            <button className="page-btn" disabled={page === 1} onClick={() => setPage((p) => p - 1)}><IconPrev /></button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button key={n} className={`page-btn${n === page ? " active" : ""}`} onClick={() => setPage(n)}>{n}</button>
            ))}
            <button className="page-btn" disabled={page === totalPages || totalPages === 0} onClick={() => setPage((p) => p + 1)}><IconNext /></button>
          </div>
        </div>
      </div>

      {/* Modals */}
      {modal?.type === "add"    && <UserModal onClose={closeModal} onSave={handleAdd} />}
      {modal?.type === "edit"   && <UserModal user={modal.user} onClose={closeModal} onSave={handleEdit} />}
      {modal?.type === "delete" && <DeleteModal user={modal.user} onClose={closeModal} onConfirm={handleDelete} />}
      {modal?.type === "view"   && <ViewModal user={modal.user} onClose={closeModal} />}
    </div>
  );
}
