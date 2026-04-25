/**
 * UserForm — dual-mode component.
 *
 * MODE 1 — Page (default, no props required):
 *   Reads :id from URL → edit mode.
 *   No :id → create mode.
 *   Dispatches to Redux and navigates to /users on success.
 *   <Route path="/users/new"       element={<UserForm />} />
 *   <Route path="/users/:id/edit"  element={<UserForm />} />
 *
 * MODE 2 — Embedded / controlled (pass props to override Redux):
 *   <UserForm
 *     initialData={user}
 *     onSubmit={async (payload) => { ... }}
 *     loading={isSaving}
 *     error={apiError}
 *   />
 *
 * Payload shape (exact match to backend):
 * {
 *   fullname, jobTitle, email, status,
 *   roleId (number), projectId (number),
 *   appSource: "CHATBOT",
 *   username, password?
 * }
 */

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import Alert from "../components/Alert";
import { useToast } from "../components/Toast";
import {
  clearSelected,
  createUser,
  fetchUserById,
  updateUser,
} from "../features/users/userSlice";
import { isEmailValid, validatePassword, validateUsername } from "../utils/validation";
import { projectService } from "../services/projectService";

// ─── Constants ────────────────────────────────────────────────────────────────

const APP_SOURCE = "CHATBOT";
const STATUSES   = ["Active", "InActive"];
const ROLES   = [{id:0, name:"Admin"}, {id:1, name:"User"} , {id:2, name:"Manager"}];

/** Normalizes list API: array, Spring page `{ content: [] }`, or `{ data: [] }`. */
function normalizeProjectList(data) {
  if (Array.isArray(data)) return data;
  return data?.content ?? data?.data ?? [];
}

// ─── Pure helpers (no React, easy to unit-test) ───────────────────────────────

/**
 * Build the controlled form state from optional backend data.
 * Passwords are never pre-filled for security.
 */
function buildInitialForm(data = {}) {
  return {
    fullname:  data.fullname  ?? "",
    jobTitle:  data.jobTitle  ?? "",
    email:     data.email     ?? "",
    status:    data.status    ?? "InActive",
    roleId:    data.roleId    != null ? String(data.roleId)    : "",
    projectId: data.projectId != null ? String(data.projectId) : "",
    username:  data.username  ?? "",
    password:  "",
  };
}

/**
 * Per-field validation. Returns an object of { fieldName: errorMessage }.
 * Empty object = valid.
 */
function validate(form, isEdit) {
  const errors = {};

  if (!form.fullname.trim())
    errors.fullname = "Full name is required.";

  if (!form.email.trim())
    errors.email = "Email is required.";
  else if (!isEmailValid(form.email))
    errors.email = "Enter a valid email address.";

  const usernameErr = validateUsername(form.username);
  if (usernameErr) errors.username = usernameErr;

  if (!isEdit) {
    const pwErr = validatePassword(form.password);
    if (pwErr) errors.password = pwErr;
  } else if (form.password) {
    const pwErr = validatePassword(form.password);
    if (pwErr) errors.password = pwErr;
  }

  if (!form.roleId || Number.isNaN(Number(form.roleId)) || Number(form.roleId) <= 0)
    errors.roleId = "A valid Role ID (> 0) is required.";

  if (form.projectId !== "" && (Number.isNaN(Number(form.projectId)) || Number(form.projectId) < 0))
    errors.projectId = "Project ID must be a non-negative number.";

  return errors;
}

/**
 * Assemble the clean JSON payload that the backend expects.
 * Password is omitted when blank (safe for edit mode).
 */
function buildPayload(form) {
  const payload = {
    fullname:  form.fullname.trim(),
    jobTitle:  form.jobTitle.trim(),
    email:     form.email.trim().toLowerCase(),
    status:    form.status,
    roleId:    Number(form.roleId),
    projectId: form.projectId !== "" ? Number(form.projectId) : 0,
    appSource: APP_SOURCE,
    username:  form.username.trim(),
  };
  if (form.password.trim()) {
    payload.password = form.password;
  }
  return payload;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function UserForm({
  initialData  = null,
  onSubmit:   onSubmitProp = null,
  loading:    loadingProp  = undefined,
  error:      errorProp    = undefined,
}) {
  // Route params — used in page mode
  const params   = useParams();
  const routeId  = params.id;
  const isEdit   = initialData != null ? true : Boolean(routeId);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast    = useToast();

  const {
    selected,
    loading: sliceLoading,
    error:   sliceError,
  } = useSelector((s) => s.users);

  // Prefer prop-injected values (embedded mode) over Redux state (page mode)
  const loading  = loadingProp  !== undefined ? loadingProp  : sliceLoading;
  const apiError = errorProp    !== undefined ? errorProp    : sliceError;

  const [form,    setForm]    = useState(() => buildInitialForm(initialData ?? {}));
  const [errors,  setErrors]  = useState({});  // per-field
  const [submitting, setSubmitting] = useState(false);

  const [projects,         setProjects]         = useState([]);
  const [projectsLoading,  setProjectsLoading]  = useState(true);
  const [projectsError,    setProjectsError]    = useState(null);

  // Fetch projects for Project dropdown (GET /api/management/projects)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setProjectsLoading(true);
      setProjectsError(null);
      try {
        const data = await projectService.getProjects();
        const list   = normalizeProjectList(data);
        if (!cancelled) setProjects(list);
      } catch {
        if (!cancelled) {
          setProjects([]);
          setProjectsError("Failed to load projects");
        }
      } finally {
        if (!cancelled) setProjectsLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // ── Page mode: load existing user from API ─────────────────────────────────
  useEffect(() => {
    if (!initialData && routeId) {
      dispatch(fetchUserById(routeId));
    }
    return () => { dispatch(clearSelected()); };
  }, [dispatch, routeId, initialData]);

  useEffect(() => {
    if (!initialData && routeId && selected) {
      setForm(buildInitialForm(selected));
    }
  }, [selected, routeId, initialData]);

  // ── Handlers ───────────────────────────────────────────────────────────────

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    // Clear the error for the field being edited
    if (errors[name]) setErrors((prev) => { const next = { ...prev }; delete next[name]; return next; });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const fieldErrors = validate(form, isEdit);
    if (Object.keys(fieldErrors).length) {
      setErrors(fieldErrors);
      return;
    }
    setErrors({});

    const payload = buildPayload(form);

    // ── Controlled / embedded mode ─────────────────────────────────────────
    if (onSubmitProp) {
      setSubmitting(true);
      try {
        await onSubmitProp(payload);
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // ── Page / Redux mode ──────────────────────────────────────────────────
    const result = isEdit
      ? await dispatch(updateUser({ id: routeId, ...payload }))
      : await dispatch(createUser(payload));

    const ac = isEdit ? updateUser : createUser;
    if (ac.fulfilled.match(result)) {
      toast(isEdit ? "User updated successfully." : "User created successfully.", "success");
      navigate("/users");
    }
    // Error is already in Redux state (apiError) — shown in the alert below
  };

  // ── Loading skeleton (page mode, fetching user to edit) ───────────────────
  if (!initialData && routeId && sliceLoading && !selected) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: 64, gap: 12, color: "var(--text-muted)", fontFamily: "'DM Sans',sans-serif" }}>
        <span className="spinner-violet" /> Loading user…
      </div>
    );
  }

  const isSubmitting = submitting || loading;

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="page-fade" style={{ maxWidth: 600 }}>
      {/* Page header — only shown in page mode */}
      {!initialData && (
        <div className="page-header">
          <h1 className="page-title">{isEdit ? "Edit User" : "Add User"}</h1>
          <p className="page-subtitle">
            {isEdit ? `Editing user #${routeId}` : "Create a new system user"}
          </p>
        </div>
      )}

      <div className="card">
        {/* API-level error */}
        {apiError && (
          <div style={{ marginBottom: 18 }}>
            <Alert type="error" message={apiError} />
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>

          {/* ── Row 1: Full Name + Job Title ─────────────────────────────── */}
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="fullname">Full Name *</label>
              <input
                id="fullname" name="fullname"
                className={`form-input${errors.fullname ? " error" : ""}`}
                value={form.fullname}
                onChange={handleChange}
                placeholder="e.g. Jane Doe"
                autoComplete="name"
              />
              {errors.fullname && <p className="form-error">{errors.fullname}</p>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="jobTitle">Job Title</label>
              <input
                id="jobTitle" name="jobTitle"
                className="form-input"
                value={form.jobTitle}
                onChange={handleChange}
                placeholder="e.g. Senior Engineer"
                autoComplete="organization-title"
              />
            </div>
          </div>

          {/* ── Row 2: Email + Status ─────────────────────────────────────── */}
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email *</label>
              <input
                id="email" name="email"
                type="email"
                className={`form-input${errors.email ? " error" : ""}`}
                value={form.email}
                onChange={handleChange}
                placeholder="jane@company.io"
                autoComplete="email"
              />
              {errors.email && <p className="form-error">{errors.email}</p>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="status">Status</label>
              <select
                id="status" name="status"
                className="form-select"
                value={form.status}
                onChange={handleChange}
              >
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          {/* ── Row 3: Role ID + Project ID ──────────────────────────────── */}
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="roleId">Role ID *</label>
              <select
                id="roleId" name="roleId"
                className="form-select"
                value={form.roleId}
                onChange={handleChange}
              >
                {ROLES.map((s) => <option key={s} value={s.id}>{s.name}</option>)}
              </select>
              
              {errors.roleId && <p className="form-error">{errors.roleId}</p>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="projectId">Project</label>
              {projectsLoading && (
                <p style={{ fontSize: 13, color: "var(--text-muted)", margin: "0 0 6px" }}>
                  Loading projects...
                </p>
              )}
              {projectsError && !projectsLoading && (
                <p style={{ fontSize: 13, color: "var(--error, #dc2626)", margin: "0 0 6px" }}>
                  {projectsError}
                </p>
              )}
              <select
                id="projectId" name="projectId"
                className="form-select"
                value={form.projectId}
                onChange={handleChange}
                disabled={projectsLoading || Boolean(projectsError)}
              >
                <option value="">— None —</option>
                {form.projectId !== "" && !projects.some((p) => String(p.id) === String(form.projectId)) && (
                  <option value={form.projectId}>
                    Project #{form.projectId} (unavailable in list)
                  </option>
                )}
                {projects.map((p) => (
                  <option key={p.id} value={String(p.id)}>{p.name ?? `Project ${p.id}`}</option>
                ))}
              </select>
              {errors.projectId && <p className="form-error">{errors.projectId}</p>}
            </div>
          </div>

          {/* ── Row 4: Username ──────────────────────────────────────────── */}
          <div className="form-group">
            <label className="form-label" htmlFor="username">Username *</label>
            <input
              id="username" name="username"
              className={`form-input${errors.username ? " error" : ""}`}
              value={form.username}
              onChange={handleChange}
              placeholder="e.g. jane_doe"
              autoComplete="username"
            />
            {errors.username && <p className="form-error">{errors.username}</p>}
          </div>

          {/* ── Row 5: Password ──────────────────────────────────────────── */}
          <div className="form-group">
            <label className="form-label" htmlFor="password">
              Password {isEdit
                ? <span style={{ fontWeight: 400, color: "var(--text-muted)" }}>(leave blank to keep unchanged)</span>
                : "*"}
            </label>
            <input
              id="password" name="password"
              type="password"
              className={`form-input${errors.password ? " error" : ""}`}
              value={form.password}
              onChange={handleChange}
              placeholder={isEdit ? "Enter new password to change…" : "At least 6 characters"}
              autoComplete="new-password"
            />
            {errors.password && <p className="form-error">{errors.password}</p>}
          </div>

          {/* ── appSource — hidden, always "CHATBOT" ─────────────────────── */}
          <input type="hidden" name="appSource" value={APP_SOURCE} />

          {/* ── Footer ───────────────────────────────────────────────────── */}
          <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              {isSubmitting && <span className="spinner" />}
              {isEdit ? "Save Changes" : "Create User"}
            </button>
            <button
              type="button"
              className="btn-secondary"
              disabled={isSubmitting}
              onClick={() => navigate("/users")}
            >
              Cancel
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
