import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchCurrentUser } from "../features/auth/authSlice";

function Dashboard() {
  const dispatch = useDispatch();
  const { user, loading } = useSelector((state) => state.auth);

  useEffect(() => {
    // Refresh profile from the server on mount (GET /api/users/me).
    dispatch(fetchCurrentUser());
  }, [dispatch]);

  return (
    <section className="page-fade space-y-4">
      <div className="rounded-2xl border border-violet-200 bg-white p-5 shadow-sm">
        <h2 className="text-2xl font-semibold text-brand-text-primary">
          Welcome, {user?.username || "User"}!
        </h2>
        <p className="mt-2 text-brand-text-secondary">
          You are logged in and viewing a protected route.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <article className="rounded-2xl border border-violet-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-brand-text-secondary">Username</p>
          <p className="mt-1 text-base font-medium text-brand-text-primary">
            {loading ? "Loading profile…" : user?.username || "—"}
          </p>
        </article>

        <article className="rounded-2xl border border-violet-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-brand-text-secondary">Role</p>
          <p className="mt-1 text-base font-medium text-brand-text-primary">
            {loading ? "Loading…" : user?.role || "—"}
          </p>
        </article>
      </div>
    </section>
  );
}

export default Dashboard;
