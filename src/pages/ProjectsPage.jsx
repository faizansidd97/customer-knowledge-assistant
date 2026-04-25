import { useCallback, useEffect, useRef, useState } from "react";
import { useToast } from "../components/Toast";

/* ─── Mock data ─────────────────────────────────────────────────────────── */
const DATASOURCES = [
  { id: "jira",      name: "Jira",          desc: "Issue & project tracking",      color: "#0052CC" },
  { id: "github",    name: "GitHub",         desc: "Source code & version control", color: "#24292e" },
  { id: "confluence",name: "Confluence",     desc: "Docs & knowledge base",         color: "#0052CC" },
  { id: "slack",     name: "Slack",          desc: "Team messaging",                color: "#4A154B" },
  { id: "gdrive",    name: "Google Drive",   desc: "Cloud file storage",            color: "#34A853" },
  { id: "notion",    name: "Notion",         desc: "Notes & documents",             color: "#000000" },
  { id: "linear",    name: "Linear",         desc: "Modern issue tracker",          color: "#5E6AD2" },
  { id: "azuredevops",name:"Azure DevOps",   desc: "MS DevOps suite",               color: "#0078D4" },
];

const MOCK_PROJECTS = [
  { id: 1,  name: "Atlas",        members: 8,  status: "active",   created: "2024-01-12", datasources: ["jira","github","slack"] },
  { id: 2,  name: "Helios",       members: 5,  status: "active",   created: "2024-02-28", datasources: ["github","confluence"] },
  { id: 3,  name: "Nova",         members: 4,  status: "inactive", created: "2024-03-10", datasources: ["jira"] },
  { id: 4,  name: "Orion",        members: 6,  status: "active",   created: "2024-04-05", datasources: ["github","linear","slack"] },
  { id: 5,  name: "Vega",         members: 3,  status: "active",   created: "2024-05-18", datasources: ["notion","gdrive"] },
  { id: 6,  name: "Lyra",         members: 7,  status: "active",   created: "2024-06-22", datasources: ["jira","github","confluence","slack"] },
  { id: 7,  name: "Cassini",      members: 2,  status: "inactive", created: "2024-07-14", datasources: [] },
  { id: 8,  name: "Polaris",      members: 9,  status: "active",   created: "2024-08-30", datasources: ["azuredevops","github"] },
  { id: 9,  name: "Cygnus",       members: 4,  status: "active",   created: "2024-09-07", datasources: ["linear","notion"] },
  { id: 10, name: "Meridian",     members: 5,  status: "inactive", created: "2024-10-19", datasources: ["jira","gdrive"] },
  { id: 11, name: "Zenith",       members: 11, status: "active",   created: "2024-11-03", datasources: ["github","slack","linear","confluence"] },
  { id: 12, name: "Aurora",       members: 6,  status: "active",   created: "2024-12-15", datasources: ["gdrive","notion"] },
];

/* ─── Icons ─────────────────────────────────────────────────────────────── */
function IconEdit()  { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M11 2l3 3-9 9H2v-3l9-9z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/></svg>; }
function IconPower() { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 2v5M5.17 4.17a5 5 0 100 7.66" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>; }
function IconTrash() { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 4h12M5 4V2h6v2M6 7v5M10 7v5M3 4l1 9h8l1-9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>; }
function IconClose() { return <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>; }
function IconChevron(){ return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 5l4 4 4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>; }
function IconFilter(){ return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 4h12M4 8h8M6 12h4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>; }
function IconPlus()  { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>; }
function IconWarning(){ return <svg width="32" height="32" viewBox="0 0 32 32" fill="none"><path d="M16 4L2 28h28L16 4z" stroke="#d97706" strokeWidth="1.8" strokeLinejoin="round"/><path d="M16 13v6M16 22v1" stroke="#d97706" strokeWidth="2" strokeLinecap="round"/></svg>; }
function IconBack()  { return <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>; }
function IconCheck() { return <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>; }
function IconPrev()  { return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M9 3L5 7l4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>; }
function IconNext()  { return <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M5 3l4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>; }

function DSIcon({ ds }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 22, height: 22, borderRadius: 4, background: ds.color, color: "white", fontSize: 10, fontWeight: 700, fontFamily: "'DM Sans',sans-serif", flexShrink: 0 }}>
      {ds.name[0]}
    </span>
  );
}

/* ─── Datasource Connect Modal (stacked) ────────────────────────────────── */
function DatasourceConnectModal({ ds, onBack, onDone }) {
  const [token, setToken]       = useState("");
  const [url, setUrl]           = useState("");
  const [showToken, setShowToken] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [connected, setConnected] = useState(false);
  const [error, setError]       = useState("");

  const handleAuthorize = () => {
    if (!token.trim()) { setError("Access key is required"); return; }
    setError("");
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setConnected(true);
    }, 1500);
  };

  return (
    <div className="modal-overlay" style={{ zIndex: 1100 }} onClick={(e) => e.target === e.currentTarget && onBack()}>
      <div className="modal-box" style={{ maxWidth: 480 }}>
        <div className="modal-header">
          <h2>Connect to {ds.name}</h2>
          <button className="btn-icon" onClick={onBack}><IconClose /></button>
        </div>

        {connected ? (
          <div style={{ textAlign: "center", padding: "24px 0" }}>
            <div style={{ width: 52, height: 52, borderRadius: "50%", background: "rgba(16,185,129,0.12)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none"><circle cx="14" cy="14" r="13" stroke="#059669" strokeWidth="1.5"/><path d="M8 14l4 4 8-8" stroke="#059669" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <p style={{ fontFamily: "'Syne',sans-serif", fontSize: 16, fontWeight: 700, color: "#059669", marginBottom: 6 }}>Connected!</p>
            <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: "var(--text-muted)" }}>
              {ds.name} has been successfully authorized.
            </p>
            <div className="modal-footer" style={{ justifyContent: "center" }}>
              <button className="btn-primary" onClick={onDone}>Done</button>
            </div>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0 20px" }}>
              <DSIcon ds={ds} />
              <div>
                <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, fontWeight: 500, color: "var(--text-primary)" }}>{ds.name}</p>
                <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: "var(--text-muted)" }}>{ds.desc}</p>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Access Key / API Token *</label>
              <div style={{ position: "relative" }}>
                <input
                  className={`form-input${error ? " error" : ""}`}
                  type={showToken ? "text" : "password"}
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="Paste your API token here"
                  style={{ paddingRight: 44 }}
                />
                <button
                  type="button"
                  onClick={() => setShowToken((v) => !v)}
                  style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }}
                >
                  {showToken ? (
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" stroke="currentColor" strokeWidth="1.4"/><circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.4"/><path d="M2 2l12 12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" stroke="currentColor" strokeWidth="1.4"/><circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.4"/></svg>
                  )}
                </button>
              </div>
              {error && <p className="form-error">{error}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Workspace / Folder URL</label>
              <input className="form-input" type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder={`https://${ds.id}.example.com/workspace`} />
            </div>

            <button className="btn-primary" style={{ width: "100%", justifyContent: "center", padding: "11px 20px" }} onClick={handleAuthorize} disabled={loading}>
              {loading ? (
                <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span className="spinner" />
                  Authorizing…
                </span>
              ) : `Authorize ${ds.name}`}
            </button>

            <div className="modal-footer">
              <button className="btn-secondary" onClick={onBack}>
                <IconBack /> Back
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ─── Project Form Modal ─────────────────────────────────────────────────── */
function ProjectModal({ project, onClose, onSave }) {
  const isEdit = !!project;
  const [name, setName]       = useState(project?.name || "");
  const [nameErr, setNameErr] = useState("");
  const [connected, setConnected] = useState(
    new Set(project?.datasources || [])
  );
  const [connectingDs, setConnectingDs] = useState(null); // ds object | null

  const handleDsCheck = (ds) => {
    if (connected.has(ds.id)) return; // already connected — don't re-open
    setConnectingDs(ds);
  };

  const handleDsConnected = (dsId) => {
    setConnected((prev) => new Set([...prev, dsId]));
    setConnectingDs(null);
  };

  const handleDsDisconnect = (dsId) => {
    setConnected((prev) => { const s = new Set(prev); s.delete(dsId); return s; });
  };

  const handleSubmit = () => {
    if (!name.trim() || name.trim().length < 3) {
      setNameErr("Project name must be at least 3 characters");
      return;
    }
    setNameErr("");
    onSave({ name: name.trim(), datasources: [...connected] });
  };

  return (
    <>
      <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className="modal-box" style={{ maxWidth: 580 }}>
          <div className="modal-header">
            <h2>{isEdit ? "Edit Project" : "Add New Project"}</h2>
            <button className="btn-icon" onClick={onClose}><IconClose /></button>
          </div>

          <div className="form-group">
            <label className="form-label">Project Name *</label>
            <input className={`form-input${nameErr ? " error" : ""}`} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aurora" />
            {nameErr && <p className="form-error">{nameErr}</p>}
          </div>

          <div className="form-group">
            <label className="form-label" style={{ marginBottom: 10 }}>Datasources</label>
            <div>
              {DATASOURCES.map((ds) => {
                const isConnected = connected.has(ds.id);
                return (
                  <div
                    key={ds.id}
                    className={`ds-row${isConnected ? " checked" : ""}`}
                    onClick={() => handleDsCheck(ds)}
                  >
                    <div className={`custom-checkbox${isConnected ? " checked" : ""}`}>
                      {isConnected && <IconCheck />}
                    </div>
                    <DSIcon ds={ds} />
                    <div style={{ flex: 1 }}>
                      <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, fontWeight: 500, color: "var(--text-primary)" }}>{ds.name}</p>
                      <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: "var(--text-muted)" }}>{ds.desc}</p>
                    </div>
                    {isConnected ? (
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "#059669", fontFamily: "'DM Sans',sans-serif" }}>
                          <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#059669", display: "inline-block" }} />
                          Connected
                        </span>
                        <button
                          className="btn-icon"
                          style={{ width: 26, height: 26, color: "#ef4444" }}
                          onClick={(e) => { e.stopPropagation(); handleDsDisconnect(ds.id); }}
                          title="Disconnect"
                        >
                          <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 2l8 8M10 2L2 10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>
                        </button>
                      </div>
                    ) : (
                      <span style={{ fontSize: 12, color: "var(--text-muted)", fontFamily: "'DM Sans',sans-serif" }}>Click to connect</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="modal-footer">
            <button className="btn-secondary" onClick={onClose}>Cancel</button>
            <button className="btn-primary" onClick={handleSubmit}>
              {isEdit ? "Save Changes" : "Create Project"}
            </button>
          </div>
        </div>
      </div>

      {connectingDs && (
        <DatasourceConnectModal
          ds={connectingDs}
          onBack={() => setConnectingDs(null)}
          onDone={() => handleDsConnected(connectingDs.id)}
        />
      )}
    </>
  );
}

/* ─── Delete Confirm ─────────────────────────────────────────────────────── */
function DeleteModal({ project, onClose, onConfirm }) {
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box-sm" style={{ textAlign: "center", padding: "32px 28px" }}>
        <div style={{ marginBottom: 16 }}><IconWarning /></div>
        <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 18, fontWeight: 700, color: "var(--text-primary)", marginBottom: 10 }}>Delete Project</h2>
        <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: "var(--text-muted)", lineHeight: 1.6 }}>
          Are you sure you want to delete <strong style={{ color: "var(--text-primary)" }}>{project.name}</strong>? This cannot be undone.
        </p>
        <div style={{ display: "flex", justifyContent: "center", gap: 10, marginTop: 24 }}>
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-danger" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}

/* ─── Filter Dropdown ───────────────────────────────────────────────────── */
function FilterDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    function h(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  return (
    <div ref={ref} className="filter-dropdown">
      <button className="btn-secondary" onClick={() => setOpen((v) => !v)}>
        <IconFilter /> Filter {value !== "All" && <span style={{ background: "var(--violet-500)", color: "white", borderRadius: "999px", fontSize: "11px", padding: "1px 6px" }}>1</span>} <IconChevron />
      </button>
      {open && (
        <div className="filter-panel">
          <p style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "'DM Sans',sans-serif", textTransform: "uppercase", letterSpacing: "0.05em", padding: "4px 12px 6px" }}>Status</p>
          {["All", "Active", "Inactive"].map((s) => (
            <div key={s} className={`filter-option${value === s ? " selected" : ""}`} onClick={() => { onChange(s); setOpen(false); }}>{s}</div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Main Page ─────────────────────────────────────────────────────────── */
const PAGE_SIZE = 8;

export default function ProjectsPage() {
  const toast = useToast();
  const [projects, setProjects]   = useState(MOCK_PROJECTS);
  const [searchRaw, setSearchRaw] = useState("");
  const [search, setSearch]       = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage]           = useState(1);
  const [modal, setModal]         = useState(null);

  useEffect(() => {
    const t = setTimeout(() => { setSearch(searchRaw); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [searchRaw]);

  const filtered = projects.filter((p) => {
    const matchQ = !search || p.name.toLowerCase().includes(search.toLowerCase());
    const matchS = statusFilter === "All" || p.status === statusFilter.toLowerCase();
    return matchQ && matchS;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const closeModal = useCallback(() => setModal(null), []);

  const handleAdd = ({ name, datasources }) => {
    setProjects((prev) => [
      { id: Date.now(), name, members: 0, status: "active", created: new Date().toISOString().slice(0, 10), datasources },
      ...prev,
    ]);
    closeModal();
    toast("Project created", "success");
  };

  const handleEdit = ({ name, datasources }) => {
    setProjects((prev) => prev.map((p) => p.id === modal.project.id ? { ...p, name, datasources } : p));
    closeModal();
    toast("Project updated", "success");
  };

  const handleDelete = () => {
    setProjects((prev) => prev.filter((p) => p.id !== modal.project.id));
    closeModal();
    toast("Project deleted", "success");
  };

  const handleToggle = (project) => {
    const next = project.status === "active" ? "inactive" : "active";
    setProjects((prev) => prev.map((p) => p.id === project.id ? { ...p, status: next } : p));
    toast(`Project ${next === "active" ? "activated" : "deactivated"}`, "info");
  };

  return (
    <div className="page-fade">
      <div className="page-header">
        <h1 className="page-title">Projects</h1>
        <p className="page-subtitle">Manage your connected data projects</p>
      </div>

      <div className="page-toolbar">
        <div className="search-bar">
          <span className="search-icon">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5"/><path d="M10.5 10.5L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
          </span>
          <input type="text" placeholder="Search projects…" value={searchRaw} onChange={(e) => setSearchRaw(e.target.value)} />
          {searchRaw && <button className="clear-btn" onClick={() => setSearchRaw("")}>×</button>}
        </div>
        <FilterDropdown value={statusFilter} onChange={(v) => { setStatusFilter(v); setPage(1); }} />
        <div className="spacer" />
        <button className="btn-primary" onClick={() => setModal({ type: "add" })}>
          <IconPlus /> Add Project
        </button>
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: 40 }}></th>
                <th>Project Name</th>
                <th>Datasources</th>
                <th>Members</th>
                <th>Status</th>
                <th>Created</th>
                <th style={{ width: 120 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: "40px 16px", color: "var(--text-muted)" }}>No projects found</td>
                </tr>
              ) : (
                paginated.map((p) => (
                  <tr key={p.id}>
                    <td><input type="checkbox" style={{ accentColor: "var(--violet-500)", width: 15, height: 15 }} /></td>
                    <td>
                      <p style={{ fontWeight: 600, fontFamily: "'Syne',sans-serif", fontSize: 14, color: "var(--text-primary)" }}>{p.name}</p>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                        {p.datasources.length === 0 ? (
                          <span style={{ fontSize: 12, color: "var(--text-muted)", fontFamily: "'DM Sans',sans-serif" }}>None</span>
                        ) : (
                          p.datasources.slice(0, 4).map((dsId) => {
                            const ds = DATASOURCES.find((d) => d.id === dsId);
                            return ds ? <DSIcon key={dsId} ds={ds} /> : null;
                          })
                        )}
                        {p.datasources.length > 4 && (
                          <span style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "'DM Sans',sans-serif", alignSelf: "center" }}>+{p.datasources.length - 4}</span>
                        )}
                      </div>
                    </td>
                    <td style={{ color: "var(--text-primary)" }}>{p.members}</td>
                    <td><span className={`badge badge-${p.status}`}>{p.status}</span></td>
                    <td style={{ color: "var(--text-muted)", fontSize: 13 }}>{p.created}</td>
                    <td>
                      <div style={{ display: "flex", gap: 4 }}>
                        <button className="btn-icon" title="Edit" onClick={() => setModal({ type: "edit", project: p })}><IconEdit /></button>
                        <button className="btn-icon" title={p.status === "active" ? "Deactivate" : "Activate"} onClick={() => handleToggle(p)}><IconPower /></button>
                        <button className="btn-icon" title="Delete" style={{ color: "#ef4444" }} onClick={() => setModal({ type: "delete", project: p })}><IconTrash /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 20px", borderTop: "1px solid var(--border)" }}>
          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: "var(--text-muted)" }}>
            {filtered.length === 0 ? "No projects" : `Showing ${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, filtered.length)} of ${filtered.length} projects`}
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

      {modal?.type === "add"    && <ProjectModal onClose={closeModal} onSave={handleAdd} />}
      {modal?.type === "edit"   && <ProjectModal project={modal.project} onClose={closeModal} onSave={handleEdit} />}
      {modal?.type === "delete" && <DeleteModal project={modal.project} onClose={closeModal} onConfirm={handleDelete} />}
    </div>
  );
}
