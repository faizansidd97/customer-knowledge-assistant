import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import ConfirmDialog from "../components/ConfirmDialog";
import { useToast } from "../components/Toast";
import {
  deleteDatasource,
  fetchDatasources,
} from "../features/datasources/datasourceSlice";

const TYPE_COLORS = {
  JIRA:         "#0052CC",
  GITHUB:       "#24292e",
  CONFLUENCE:   "#0052CC",
  SLACK:        "#4A154B",
  GOOGLE_DRIVE: "#34A853",
  NOTION:       "#000000",
  LINEAR:       "#5E6AD2",
  AZURE_DEVOPS: "#0078D4",
};

function TypeBadge({ type }) {
  const color = TYPE_COLORS[type?.toUpperCase()] ?? "#6B7280";
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
      <span style={{ width: 9, height: 9, borderRadius: "50%", background: color, display: "inline-block", flexShrink: 0 }} />
      <span style={{ fontSize: 13, color: "var(--text-primary)", fontFamily: "'DM Sans',sans-serif" }}>{type ?? "—"}</span>
    </span>
  );
}

export default function DatasourceList() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast    = useToast();
  const { list, loading, error } = useSelector((s) => s.datasources);

  const [search,  setSearch]  = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [confirm, setConfirm] = useState(null);

  useEffect(() => {
    dispatch(fetchDatasources());
  }, [dispatch]);

  const allTypes = ["All", ...new Set(list.map((d) => d.type).filter(Boolean))];

  const filtered = list.filter((d) => {
    const q = search.toLowerCase();
    const matchQ = !q || (d.name ?? "").toLowerCase().includes(q) || (d.type ?? "").toLowerCase().includes(q);
    const matchT = typeFilter === "All" || d.type === typeFilter;
    return matchQ && matchT;
  });

  const handleDelete = async () => {
    const result = await dispatch(deleteDatasource(confirm.id));
    if (deleteDatasource.fulfilled.match(result)) {
      toast(`Datasource "${confirm.name}" deleted.`, "success");
    } else {
      toast(result.payload ?? "Delete failed.", "error");
    }
    setConfirm(null);
  };

  return (
    <div className="page-fade">
      <div className="page-header">
        <h1 className="page-title">Datasources</h1>
        <p className="page-subtitle">Manage external data integrations and connections</p>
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
            placeholder="Search datasources…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && <button className="clear-btn" onClick={() => setSearch("")}>×</button>}
        </div>

        {/* Dynamic type filter */}
        {allTypes.length > 1 && (
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {allTypes.slice(0, 6).map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                style={{
                  padding: "6px 12px",
                  borderRadius: "var(--radius-sm)",
                  border: "1px solid var(--border)",
                  fontSize: 12,
                  fontFamily: "'DM Sans',sans-serif",
                  cursor: "pointer",
                  background: typeFilter === t ? "var(--violet-500)" : "transparent",
                  color:      typeFilter === t ? "white" : "var(--text-muted)",
                  borderColor: typeFilter === t ? "var(--violet-500)" : "var(--border)",
                  transition: "all 0.2s ease",
                }}
              >
                {t}
              </button>
            ))}
          </div>
        )}

        <div className="spacer" />

        <Link to="/datasources/new" className="btn-primary">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
          </svg>
          Add Datasource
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
            <span className="spinner-violet" /> Loading datasources…
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Connection URL</th>
                  <th>Status</th>
                  <th style={{ width: 130 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: "center", padding: "40px 16px", color: "var(--text-muted)" }}>
                      {search ? "No datasources match your search." : "No datasources found."}
                    </td>
                  </tr>
                ) : (
                  filtered.map((ds, i) => (
                    <tr key={ds.id ?? i}>
                      <td style={{ color: "var(--text-muted)", width: 48 }}>{i + 1}</td>
                      <td style={{ fontWeight: 500 }}>{ds.name}</td>
                      <td><TypeBadge type={ds.type} /></td>
                      <td>
                        <span style={{ fontSize: 12, color: "var(--text-muted)", fontFamily: "monospace", wordBreak: "break-all" }}>
                          {ds.connectionUrl ?? ds.url ?? "—"}
                        </span>
                      </td>
                      <td>
                        {ds.status ? (
                          <span className={`badge badge-${ds.status.toLowerCase() === "active" || ds.status.toLowerCase() === "connected" ? "active" : "inactive"}`}>
                            {ds.status}
                          </span>
                        ) : "—"}
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button
                            className="btn-icon"
                            title="Edit"
                            onClick={() => navigate(`/datasources/${ds.id}/edit`)}
                          >
                            <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                              <path d="M10.5 2l2.5 2.5-8 8H2.5v-2.5l8-8z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
                            </svg>
                          </button>
                          <button
                            className="btn-icon"
                            title="Delete"
                            style={{ color: "#ef4444" }}
                            onClick={() => setConfirm({ id: ds.id, name: ds.name })}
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
          title="Delete Datasource"
          message={`Delete "${confirm.name}"? All connections will be removed.`}
          onConfirm={handleDelete}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}
