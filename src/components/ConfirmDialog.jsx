/**
 * Reusable delete-confirmation modal.
 * Uses the global `.modal-overlay` and `.modal-box-sm` CSS classes.
 *
 * Usage:
 *   <ConfirmDialog
 *     message="Delete Alice Mercer? This cannot be undone."
 *     onConfirm={handleDelete}
 *     onCancel={() => setConfirm(null)}
 *   />
 */
export default function ConfirmDialog({ title = "Confirm Delete", message, onConfirm, onCancel }) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div
        className="modal-box-sm"
        style={{ textAlign: "center", padding: "28px 24px" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Warning icon */}
        <div style={{ marginBottom: 14 }}>
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none" style={{ margin: "0 auto" }}>
            <path d="M18 4L3 31h30L18 4z" stroke="#d97706" strokeWidth="2" strokeLinejoin="round" fill="rgba(245,158,11,0.08)"/>
            <path d="M18 15v7M18 25v1" stroke="#d97706" strokeWidth="2.2" strokeLinecap="round"/>
          </svg>
        </div>

        <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 17, fontWeight: 700, color: "var(--text-primary)", marginBottom: 8 }}>
          {title}
        </h3>

        {message && (
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: "var(--text-muted)", lineHeight: 1.6 }}>
            {message}
          </p>
        )}

        <div style={{ display: "flex", justifyContent: "center", gap: 10, marginTop: 22 }}>
          <button className="btn-secondary" onClick={onCancel}>Cancel</button>
          <button className="btn-danger"    onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}
