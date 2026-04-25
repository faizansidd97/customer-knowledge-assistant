/**
 * ProjectForm — create & edit mode.
 *
 * API payload (submitted to backend):
 * {
 *   name, status,
 *   datasourceId (number),
 *   apiKey, folderUrl
 * }
 *
 * Routes:
 *   /projects/new        → create mode
 *   /projects/:id/edit   → edit mode (pre-fills from Redux selected)
 */

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import Alert from "../components/Alert";
import ConfirmDialog from "../components/ConfirmDialog";
import DatasourceModal, { DsIcon } from "../components/DatasourceModal";
import { useToast } from "../components/Toast";
import {
  clearSelected,
  createProject,
  fetchProjectById,
  updateProject,
} from "../features/projects/projectSlice";
import apiClient from "../services/apiClient";

// ─── Datasource configuration ─────────────────────────────────────────────────
// Update `id` values to match your backend's datasource IDs.
const DATASOURCES = [
  {
    id:          1,
    name:        "GitHub",
    initials:    "GH",
    color:       "#24292E",
    description: "GitHub — source code & version control",
    urlPlaceholder: "https://github.com/your-org",
  },
  {
    id:          2,
    name:        "Jira",
    initials:    "Ji",
    color:       "#0052CC",
    description: "Atlassian Jira — issue & project tracker",
    urlPlaceholder: "https://yourorg.atlassian.net",
  },
 
  {
    id:          3,
    name:        "GitLab",
    initials:    "GL",
    color:       "#FC6D26",
    description: "GitLab — DevOps platform",
    urlPlaceholder: "https://gitlab.com/your-group",
  },
  {
    id:          4,
    name:        "Bitbucket",
    initials:    "Bb",
    color:       "#0747A6",
    description: "Bitbucket — Git repository management",
    urlPlaceholder: "https://bitbucket.org/your-workspace",
  },
  {
    id:          5,
    name:        "Custom",
    initials:    "Cu",
    color:       "#8B5CF6",
    description: "Custom — any other data source",
    urlPlaceholder: "https://your-custom-source.example.com",
  },
];

const STATUSES = ["Active", "InActive"];

// ─── Pure helpers ─────────────────────────────────────────────────────────────

function buildInitialForm(data = {}) {
  return {
    name:   data.name   ?? "",
    status: data.status ?? "Active",
  };
}

function buildInitialDsConfig(data = {}) {
  if (!data.datasourceId) return null;
  return {
    datasourceId: data.datasourceId,
    apiKey:       data.apiKey    ?? "",
    folderUrl:    data.folderUrl ?? "",
  };
}

/**
 * Assembles the exact payload the backend expects.
 */
function buildPayload(form, dsConfig) {
  return {
    name:         form.name.trim(),
    status:       form.status,
    datasourceId: dsConfig?.datasourceId ?? 0,
    apiKey:       dsConfig?.apiKey       ?? "",
    folderUrl:    dsConfig?.folderUrl    ?? "",
  };
}

/**
 * Per-field validation. Returns { fieldName: errorMessage } or {}.
 */
function validate(form, dsConfig) {
  const errors = {};
  if (!form.name.trim() || form.name.trim().length < 2)
    errors.name = "Project name must be at least 2 characters.";
  if (!dsConfig)
    errors.datasource = "Please select and configure a datasource before submitting.";
  return errors;
}

/**
 * projectId from create/update body; on edit, falls back to route id.
 */
function extractProjectIdFromResponse(payload, isEdit, routeId) {
  if (payload && typeof payload === "object") {
    const v = payload.id ?? payload.projectId;
    if (v != null) {
      const n = Number(v);
      return Number.isNaN(n) ? null : n;
    }
  }
  if (isEdit && routeId != null) {
    const n = Number(routeId);
    return Number.isNaN(n) ? null : n;
  }
  return null;
}

/**
 * Secondary POST after successful project save. Failures are logged only; main flow is unaffected.
 */
async function connectProjectDatasource(projectId, dsConfig) {
  if (projectId == null || !dsConfig?.datasourceId) return;
  try {
    await apiClient.post("/api/project-datasource/connect", {
      projectId,
      datasourceId: dsConfig.datasourceId,
      apiKey:       dsConfig.apiKey    ?? "",
      folderUrl:    dsConfig.folderUrl ?? "",
    });
  } catch (err) {
    console.error("[project-datasource/connect]", err);
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ProjectForm() {
  const { id }   = useParams();
  const isEdit   = Boolean(id);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast    = useToast();

  const { selected, loading, error: apiError } = useSelector((s) => s.projects);

  // Basic form fields
  const [form,    setForm]    = useState(() => buildInitialForm());
  // Active datasource config: { datasourceId, apiKey, folderUrl } | null
  const [dsConfig, setDsConfig] = useState(null);
  // Which datasource the modal is currently open for
  const [modalDs,  setModalDs]  = useState(null);
  // Confirmation before removing a datasource
  const [deselectConfirm, setDeselectConfirm] = useState(false);
  // Per-field errors
  const [errors, setErrors] = useState({});

  // ── Edit mode: load from API ───────────────────────────────────────────────
  useEffect(() => {
    if (isEdit) dispatch(fetchProjectById(id));
    return () => dispatch(clearSelected());
  }, [dispatch, id, isEdit]);

  useEffect(() => {
    if (isEdit && selected) {
      setForm(buildInitialForm(selected));
      const cfg = buildInitialDsConfig(selected);
      if (cfg) setDsConfig(cfg);
    }
  }, [isEdit, selected]);

  // ── Field handlers ─────────────────────────────────────────────────────────

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => { const n = { ...prev }; delete n[name]; return n; });
  };

  // ── Datasource checkbox logic ──────────────────────────────────────────────

  const handleDsClick = (ds) => {
    // Clicking the already-selected datasource → confirm removal
    if (dsConfig?.datasourceId === ds.id) {
      setDeselectConfirm(true);
      return;
    }
    // Open modal for the newly clicked datasource
    setModalDs(ds);
  };

  const handleModalSave = ({ apiKey, folderUrl }) => {
    setDsConfig({ datasourceId: modalDs.id, apiKey, folderUrl });
    setModalDs(null);
    // Clear datasource error if present
    if (errors.datasource) setErrors((p) => { const n = { ...p }; delete n.datasource; return n; });
    toast(`${modalDs.name} connected successfully.`, "success");
  };

  const handleModalCancel = () => {
    setModalDs(null);
    // If no previous config existed, also clear the selection
    // (nothing to clear since we don't set dsConfig until modal saves)
  };

  const handleDeselectConfirm = () => {
    setDsConfig(null);
    setDeselectConfirm(false);
    toast("Datasource removed.", "info");
  };

  // ── Form submission ────────────────────────────────────────────────────────

  const handleSubmit = async (e) => {
    e.preventDefault();

    const fieldErrors = validate(form, dsConfig);
    if (Object.keys(fieldErrors).length) {
      setErrors(fieldErrors);
      // Scroll to first error
      const firstErrorKey = Object.keys(fieldErrors)[0];
      document.getElementById(firstErrorKey)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setErrors({});

    const payload = buildPayload(form, dsConfig);

    const result = isEdit
      ? await dispatch(updateProject({ id, ...payload }))
      : await dispatch(createProject(payload));

    const ac = isEdit ? updateProject : createProject;
    if (ac.fulfilled.match(result)) {
      const projectId = extractProjectIdFromResponse(result.payload, isEdit, id);
      void connectProjectDatasource(projectId, dsConfig);
      toast(isEdit ? "Project updated successfully." : "Project created successfully.", "success");
      navigate("/projects");
    }
    // apiError from Redux is shown in the Alert below
  };

  // ── Loading skeleton (edit mode, fetching) ─────────────────────────────────
  if (isEdit && loading && !selected) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: 64, gap: 12, color: "var(--text-muted)", fontFamily: "'DM Sans',sans-serif" }}>
        <span className="spinner-violet" /> Loading project…
      </div>
    );
  }

  const activeDatasource = DATASOURCES.find((d) => d.id === dsConfig?.datasourceId);

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="page-fade" style={{ maxWidth: 640 }}>
      {/* Page header */}
      <div className="page-header">
        <h1 className="page-title">{isEdit ? "Edit Project" : "New Project"}</h1>
        <p className="page-subtitle">
          {isEdit ? `Editing project #${id}` : "Configure a new data project and connect a datasource"}
        </p>
      </div>

      {apiError && (
        <div style={{ marginBottom: 16 }}>
          <Alert type="error" message={apiError} />
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>

        {/* ── Section 1: Basic Info ───────────────────────────────────────── */}
        <div className="card" style={{ marginBottom: 16 }}>
          <p style={{ fontFamily: "'Syne',sans-serif", fontSize: 14, fontWeight: 700, color: "var(--text-secondary)", marginBottom: 18, textTransform: "uppercase", letterSpacing: "0.05em" }}>
            Project Details
          </p>

          {/* Name + Status */}
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="name">Project Name *</label>
              <input
                id="name" name="name"
                className={`form-input${errors.name ? " error" : ""}`}
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Atlas"
              />
              {errors.name && <p className="form-error">{errors.name}</p>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="status">Status</label>
              <select id="status" name="status" className="form-select" value={form.status} onChange={handleChange}>
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* ── Section 2: Datasource Selection ─────────────────────────────── */}
        <div className="card" style={{ marginBottom: 16 }} id="datasource">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
            <p style={{ fontFamily: "'Syne',sans-serif", fontSize: 14, fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Datasource *
            </p>
            <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: "var(--text-muted)" }}>
              Select one — click to connect
            </span>
          </div>

          {errors.datasource && (
            <div style={{ marginBottom: 14 }}>
              <Alert type="error" message={errors.datasource} />
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {DATASOURCES.map((ds) => {
              const isSelected   = dsConfig?.datasourceId === ds.id;
              const isConfigured = isSelected && dsConfig?.apiKey;

              return (
                <DatasourceRow
                  key={ds.id}
                  ds={ds}
                  isSelected={isSelected}
                  isConfigured={isConfigured}
                  onClick={() => handleDsClick(ds)}
                  onEdit={() => setModalDs(ds)}
                />
              );
            })}
          </div>

          {/* Configured datasource summary */}
          {activeDatasource && dsConfig?.apiKey && (
            <div style={{ marginTop: 14, padding: "10px 14px", background: "rgba(16,185,129,0.07)", border: "1px solid rgba(16,185,129,0.25)", borderRadius: "var(--radius-sm)", display: "flex", alignItems: "center", gap: 10 }}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="7" stroke="#059669" strokeWidth="1.4"/>
                <path d="M5 8l2 2 4-4" stroke="#059669" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: "#059669" }}>
                <strong>{activeDatasource.name}</strong> connected — {dsConfig.folderUrl}
              </span>
            </div>
          )}
        </div>

        {/* ── Submit ──────────────────────────────────────────────────────── */}
        <div style={{ display: "flex", gap: 10 }}>
          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
            title={!dsConfig ? "Configure a datasource first" : undefined}
          >
            {loading && <span className="spinner" />}
            {isEdit ? "Save Changes" : "Create Project"}
          </button>
          <button
            type="button"
            className="btn-secondary"
            disabled={loading}
            onClick={() => navigate("/projects")}
          >
            Cancel
          </button>
        </div>

      </form>

      {/* ── Datasource connection modal ────────────────────────────────────── */}
      {modalDs && (
        <DatasourceModal
          datasource={modalDs}
          initialApiKey={dsConfig?.datasourceId === modalDs.id ? dsConfig.apiKey    : ""}
          initialFolderUrl={dsConfig?.datasourceId === modalDs.id ? dsConfig.folderUrl : ""}
          onSave={handleModalSave}
          onCancel={handleModalCancel}
        />
      )}

      {/* ── Deselect confirmation ──────────────────────────────────────────── */}
      {deselectConfirm && (
        <ConfirmDialog
          title="Remove Datasource"
          message={`Remove the ${activeDatasource?.name} connection? You'll need to re-enter credentials if you reconnect.`}
          onConfirm={handleDeselectConfirm}
          onCancel={() => setDeselectConfirm(false)}
        />
      )}
    </div>
  );
}

// ─── DatasourceRow sub-component ──────────────────────────────────────────────

function DatasourceRow({ ds, isSelected, isConfigured, onClick, onEdit }) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => e.key === "Enter" && onClick()}
      style={{
        display:      "flex",
        alignItems:   "center",
        gap:          14,
        padding:      "12px 16px",
        borderRadius: "var(--radius-sm)",
        border:       `1px solid ${isSelected ? "var(--violet-500)" : "var(--border)"}`,
        background:   isSelected ? "rgba(139,92,246,0.06)" : "var(--bg-secondary)",
        cursor:       "pointer",
        transition:   "all 0.2s ease",
        userSelect:   "none",
      }}
      onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.borderColor = "var(--border-hover)"; }}
      onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.borderColor = "var(--border)"; }}
    >
      {/* Custom checkbox */}
      <div
        style={{
          width:          20,
          height:         20,
          borderRadius:   5,
          border:         `2px solid ${isSelected ? "var(--violet-500)" : "var(--border-hover)"}`,
          background:     isSelected ? "var(--violet-500)" : "transparent",
          display:        "flex",
          alignItems:     "center",
          justifyContent: "center",
          flexShrink:     0,
          transition:     "all 0.2s ease",
        }}
      >
        {isSelected && (
          <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
            <path d="M2 5.5l2.5 2.5 4.5-4.5" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </div>

      {/* Icon */}
      <DsIcon datasource={ds} size={34} />

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontFamily: "'DM Sans',sans-serif", fontWeight: 600, fontSize: 14, color: "var(--text-primary)", margin: 0 }}>
          {ds.name}
        </p>
        <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: "var(--text-muted)", margin: "2px 0 0" }}>
          {ds.description}
        </p>
      </div>

      {/* Status + Edit */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }} onClick={(e) => e.stopPropagation()}>
        {isConfigured ? (
          <>
            <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "#059669", fontFamily: "'DM Sans',sans-serif" }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#059669", display: "inline-block" }} />
              Connected
            </span>
            <button
              className="btn-icon"
              title="Edit connection"
              style={{ width: 28, height: 28 }}
              onClick={(e) => { e.stopPropagation(); onEdit(); }}
            >
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <path d="M9 2l2 2-7 7H2V9l7-7z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
              </svg>
            </button>
          </>
        ) : (
          <span style={{ fontSize: 12, color: "var(--text-muted)", fontFamily: "'DM Sans',sans-serif" }}>
            Click to connect
          </span>
        )}
      </div>
    </div>
  );
}
