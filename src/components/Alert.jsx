/**
 * Inline alert banner for auth pages (Login / Signup / ForgotPassword).
 * Not to be confused with the floating Toast system used inside the dashboard.
 *
 * Usage:
 *   <Alert type="error"   message="Invalid credentials." />
 *   <Alert type="success" message="Account created." />
 *   <Alert type="info"    message="Check your email." />
 */
function Alert({ message, type = "info" }) {
  if (!message) return null;

  const styles = {
    error: {
      wrapper: "border-red-200 bg-red-50 text-red-700",
      icon: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0 mt-px">
          <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.4" />
          <path d="M8 5v3.5M8 10.5v.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      ),
    },
    success: {
      wrapper: "border-green-200 bg-green-50 text-green-700",
      icon: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0 mt-px">
          <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.4" />
          <path d="M5 8l2 2 4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    info: {
      wrapper: "border-violet-200 bg-violet-50 text-violet-700",
      icon: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0 mt-px">
          <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.4" />
          <path d="M8 7v4M8 5v.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      ),
    },
  };

  const { wrapper, icon } = styles[type] ?? styles.info;

  return (
    <div
      role="alert"
      className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm font-medium ${wrapper}`}
    >
      {icon}
      <span>{message}</span>
    </div>
  );
}

export default Alert;
