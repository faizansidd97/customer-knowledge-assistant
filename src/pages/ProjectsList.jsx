import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import ConfirmDialog from "../components/ConfirmDialog";
import { useToast } from "../components/Toast";
import { deleteProject, fetchProjects } from "../features/projects/projectSlice";

export default function ProjectsList() {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const toast     = useToast();
  const { list, loading, error } = useSelector((s) => s.projects);

  const [search,  setSearch]  = useState("");
  const [filter,  setFilter]  = useState("All");  // All | ACTIVE | INACTIVE
  const [confirm, setConfirm] = useState(null);

  useEffect(() => {
    dispatch(fetchProjects());
  }, [dispatch]);

  const filtered = list.filter((p) => {
    const q = search.toLowerCase();
    const matchQ = !q || (p.name ?? "").toLowerCase().includes(q) || (p.description ?? "").toLowerCase().includes(q);
    const matchS = filter === "All" || (p.status ?? "").toUpperCase() === filter;
    return matchQ && matchS;
  });

  const handleDelete = async () => {
    const result = await dispatch(deleteProject(confirm.id));
    if (deleteProject.fulfilled.match(result)) {
      toast(`Project "${confirm.name}" deleted.`, "success");
    } else {
      toast(result.payload ?? "Delete failed.", "error");
    }
    setConfirm(null);
  };

  return (
    <div className="page-fade">
      <div className="page-header">
        <h1 className="page-title">Projects</h1>
        <p className="page-subtitle">Manage connected data projects</p>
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
            placeholder="Search projects…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && <button className="clear-btn" onClick={() => setSearch("")}>×</button>}
        </div>

        {/* Status filter pills */}
        <div style={{ display: "flex", gap: 6 }}>
          {["All", "ACTIVE", "INACTIVE"].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              style={{
                padding: "6px 12px",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--border)",
                fontSize: 13,
                fontFamily: "'DM Sans',sans-serif",
                cursor: "pointer",
                background: filter === s ? "var(--violet-500)" : "transparent",
                color:      filter === s ? "white" : "var(--text-muted)",
                borderColor: filter === s ? "var(--violet-500)" : "var(--border)",
                transition: "all 0.2s ease",
              }}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="spacer" />

        <Link to="/projects/new" className="btn-primary">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
          </svg>
          Add Project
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
            <span className="spinner-violet" /> Loading projects…
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th style={{ width: 130 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: "center", padding: "40px 16px", color: "var(--text-muted)" }}>
                      {search ? "No projects match your search." : "No projects found."}
                    </td>
                  </tr>
                ) : (
                  filtered.map((project, i) => (
                    <tr key={project.id ?? i}>
                      <td style={{ color: "var(--text-muted)", width: 48 }}>{i + 1}</td>
                      <td>
                        <p style={{ fontFamily: "'Syne',sans-serif", fontWeight: 600, fontSize: 14, color: "var(--text-primary)" }}>
                          {project.name}
                        </p>
                      </td>
                      <td style={{ color: "var(--text-muted)", fontSize: 13, maxWidth: 260 }}>
                        {project.description ?? "—"}
                      </td>
                      <td>
                        {project.status ? (
                          <span className={`badge badge-${project.status.toLowerCase() === "active" ? "active" : "inactive"}`}>
                            {project.status}
                          </span>
                        ) : "—"}
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button
                            className="btn-icon"
                            title="Edit"
                            onClick={() => navigate(`/projects/${project.id}/edit`)}
                          >
                            <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                              <path d="M10.5 2l2.5 2.5-8 8H2.5v-2.5l8-8z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
                            </svg>
                          </button>
                          <button
                            className="btn-icon"
                            title="Delete"
                            style={{ color: "#ef4444" }}
                            onClick={() => setConfirm({ id: project.id, name: project.name })}
                          >
                            <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                              <path d="M2 3.5h11M5 3.5V2h5v1.5M4 3.5l.8 9h6.4l.8-9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {confirm && (
        <ConfirmDialog
          title="Delete Project"
          message={`Delete "${confirm.name}"? All associated data will be removed.`}
          onConfirm={handleDelete}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}
