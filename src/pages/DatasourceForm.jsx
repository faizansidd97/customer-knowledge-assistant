import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import Alert from "../components/Alert";
import { useToast } from "../components/Toast";
import {
  clearSelected,
  createDatasource,
  fetchDatasourceById,
  updateDatasource,
} from "../features/datasources/datasourceSlice";

const DS_TYPES = [
  "JIRA",
  "GITHUB",
  "CONFLUENCE",
  "SLACK",
  "GOOGLE_DRIVE",
  "NOTION",
  "LINEAR",
  "AZURE_DEVOPS",
];

const STATUSES = ["ACTIVE", "INACTIVE"];

const EMPTY_FORM = {
  name:          "",
  type:          "",
  connectionUrl: "",
  accessToken:   "",
  status:        "ACTIVE",
};

export default function DatasourceForm() {
  const { id }   = useParams();
  const isEdit   = Boolean(id);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast    = useToast();

  const { selected, loading, error } = useSelector((s) => s.datasources);

  const [form,      setForm]      = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [showToken, setShowToken] = useState(false);

  useEffect(() => {
    if (isEdit) dispatch(fetchDatasourceById(id));
    return () => dispatch(clearSelected());
  }, [dispatch, id, isEdit]);

  useEffect(() => {
    if (isEdit && selected) {
      setForm({
        name:          selected.name          ?? "",
        type:          selected.type          ?? "",
        connectionUrl: selected.connectionUrl ?? selected.url ?? "",
        accessToken:   "",  // Never prefill secrets
        status:        selected.status        ?? "ACTIVE",
      });
    }
  }, [isEdit, selected]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormError("");
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    if (!form.name.trim())          return "Datasource name is required.";
    if (!form.type)                 return "Please select a type.";
    if (!form.connectionUrl.trim()) return "Connection URL is required.";
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) { setFormError(err); return; }

    // Only send accessToken if the user entered one (don't overwrite with blank in edit mode)
    const payload = {
      name:          form.name.trim(),
      type:          form.type,
      connectionUrl: form.connectionUrl.trim(),
      status:        form.status,
    };
    if (form.accessToken.trim()) payload.accessToken = form.accessToken.trim();

    const result = isEdit
      ? await dispatch(updateDatasource({ id, ...payload }))
      : await dispatch(createDatasource(payload));

    const ac = isEdit ? updateDatasource : createDatasource;
    if (ac.fulfilled.match(result)) {
      toast(isEdit ? "Datasource updated." : "Datasource created.", "success");
      navigate("/datasources");
    } else {
      setFormError(result.payload ?? "Something went wrong.");
    }
  };

  if (isEdit && loading && !selected) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: 60, color: "var(--text-muted)", gap: 12 }}>
        <span className="spinner-violet" /> Loading datasource…
      </div>
    );
  }

  return (
    <div className="page-fade" style={{ maxWidth: 520 }}>
      <div className="page-header">
        <h1 className="page-title">{isEdit ? "Edit Datasource" : "New Datasource"}</h1>
        <p className="page-subtitle">{isEdit ? `Editing datasource #${id}` : "Connect a new external data source"}</p>
      </div>

      <div className="card">
        {formError && <div style={{ marginBottom: 16 }}><Alert type="error" message={formError} /></div>}
        {error     && <div style={{ marginBottom: 16 }}><Alert type="error" message={error} /></div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="name">Name *</label>
            <input
              id="name" name="name"
              className="form-input"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Production Jira"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="type">Type *</label>
            <select id="type" name="type" className="form-select" value={form.type} onChange={handleChange}>
              <option value="" disabled>Select type…</option>
              {DS_TYPES.map((t) => <option key={t} value={t}>{t.replace(/_/g, " ")}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="connectionUrl">Connection URL *</label>
            <input
              id="connectionUrl" name="connectionUrl"
              type="url"
              className="form-input"
              value={form.connectionUrl}
              onChange={handleChange}
              placeholder="https://yourorg.atlassian.net"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="accessToken">
              Access Token / API Key {isEdit && <span style={{ fontWeight: 400, color: "var(--text-muted)" }}>(leave blank to keep existing)</span>}
            </label>
            <div style={{ position: "relative" }}>
              <input
                id="accessToken" name="accessToken"
                type={showToken ? "text" : "password"}
                className="form-input"
                value={form.accessToken}
                onChange={handleChange}
                placeholder={isEdit ? "Enter to replace existing token…" : "Paste your token here"}
                style={{ paddingRight: 44 }}
              />
              <button
                type="button"
                onClick={() => setShowToken((v) => !v)}
                style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }}
                title={showToken ? "Hide" : "Show"}
              >
                {showToken
                  ? <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" stroke="currentColor" strokeWidth="1.4"/><circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.4"/><path d="M2 2l12 12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>
                  : <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" stroke="currentColor" strokeWidth="1.4"/><circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.4"/></svg>
                }
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="status">Status</label>
            <select id="status" name="status" className="form-select" value={form.status} onChange={handleChange}>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading && <span className="spinner" />}
              {isEdit ? "Save Changes" : "Create Datasource"}
            </button>
            <button type="button" className="btn-secondary" onClick={() => navigate("/datasources")}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
