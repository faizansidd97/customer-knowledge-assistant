/**
 * DatasourceModal — collects apiKey + folderUrl for a selected datasource.
 *
 * Props:
 *   datasource      — { id, name, color, Icon }
 *   initialApiKey   — pre-fill for edit mode
 *   initialFolderUrl— pre-fill for edit mode
 *   onSave({ apiKey, folderUrl }) — called when user confirms
 *   onCancel        — called on cancel or overlay click
 */
import { useEffect, useRef, useState } from "react";

export default function DatasourceModal({
  datasource,
  initialApiKey    = "",
  initialFolderUrl = "",
  onSave,
  onCancel,
}) {
  const [apiKey,     setApiKey]     = useState(initialApiKey);
  const [folderUrl,  setFolderUrl]  = useState(initialFolderUrl);
  const [showKey,    setShowKey]    = useState(false);
  const [errors,     setErrors]     = useState({});
  const firstInputRef = useRef(null);

  // Focus the first input when the modal opens
  useEffect(() => {
    const t = setTimeout(() => firstInputRef.current?.focus(), 60);
    return () => clearTimeout(t);
  }, []);

  // Close on Escape
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onCancel(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onCancel]);

  const validate = () => {
    const e = {};
    if (!apiKey.trim())    e.apiKey    = "API Key / Access Token is required.";
    if (!folderUrl.trim()) e.folderUrl = "Folder / Workspace URL is required.";
    return e;
  };

  const handleSave = () => {
    const fieldErrors = validate();
    if (Object.keys(fieldErrors).length) { setErrors(fieldErrors); return; }
    onSave({ apiKey: apiKey.trim(), folderUrl: folderUrl.trim() });
  };

  return (
    <div
      className="modal-overlay"
      style={{ zIndex: 1100 }}
      onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}
    >
      <div className="modal-box" style={{ maxWidth: 500 }}>
        {/* Header */}
        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <DsIcon datasource={datasource} size={32} />
            <div>
              <h2 style={{ margin: 0 }}>Connect {datasource.name}</h2>
              <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: "var(--text-muted)", margin: "2px 0 0" }}>
                {datasource.description}
              </p>
            </div>
          </div>
          <button className="btn-icon" onClick={onCancel} aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        {/* API Key */}
        <div className="form-group">
          <label className="form-label" htmlFor="ds-apiKey">
            API Key / Access Token *
          </label>
          <div style={{ position: "relative" }}>
            <input
              ref={firstInputRef}
              id="ds-apiKey"
              type={showKey ? "text" : "password"}
              className={`form-input${errors.apiKey ? " error" : ""}`}
              value={apiKey}
              onChange={(e) => { setApiKey(e.target.value); if (errors.apiKey) setErrors((p) => ({ ...p, apiKey: "" })); }}
              placeholder="Paste your API key or personal access token"
              style={{ paddingRight: 44 }}
              autoComplete="off"
            />
            <button
              type="button"
              title={showKey ? "Hide" : "Show"}
              onClick={() => setShowKey((v) => !v)}
              style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", display: "flex", padding: 2 }}
            >
              {showKey ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
          {errors.apiKey && <p className="form-error">{errors.apiKey}</p>}
          <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 5, fontFamily: "'DM Sans',sans-serif" }}>
            Your token is stored securely and never exposed in the UI.
          </p>
        </div>

        {/* Folder / Workspace URL */}
        <div className="form-group">
          <label className="form-label" htmlFor="ds-folderUrl">
            Folder / Workspace URL *
          </label>
          <input
            id="ds-folderUrl"
            type="url"
            className={`form-input${errors.folderUrl ? " error" : ""}`}
            value={folderUrl}
            onChange={(e) => { setFolderUrl(e.target.value); if (errors.folderUrl) setErrors((p) => ({ ...p, folderUrl: "" })); }}
            placeholder={datasource.urlPlaceholder ?? "https://your-workspace.example.com"}
            autoComplete="off"
          />
          {errors.folderUrl && <p className="form-error">{errors.folderUrl}</p>}
        </div>

        {/* Footer */}
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onCancel}>Cancel</button>
          <button className="btn-primary"   onClick={handleSave}>
            Save Connection
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Icon helpers ────────────────────────────────────────────────────────── */

function DsIcon({ datasource, size = 28 }) {
  return (
    <span
      style={{
        display:        "inline-flex",
        alignItems:     "center",
        justifyContent: "center",
        width:          size,
        height:         size,
        borderRadius:   size * 0.25,
        background:     datasource.color,
        color:          "#fff",
        fontFamily:     "'Syne', sans-serif",
        fontWeight:     700,
        fontSize:       size * 0.45,
        flexShrink:     0,
      }}
    >
      {datasource.initials ?? datasource.name[0]}
    </span>
  );
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}
function EyeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" stroke="currentColor" strokeWidth="1.4"/>
      <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.4"/>
    </svg>
  );
}
function EyeOffIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" stroke="currentColor" strokeWidth="1.4"/>
      <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.4"/>
      <path d="M2 2l12 12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
    </svg>
  );
}

// Named export so ProjectForm can reuse the icon
export { DsIcon };
