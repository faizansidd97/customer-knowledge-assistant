import { Outlet } from "react-router-dom";

function AuthLayout() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-brand-bg px-4 py-8">
      <section className="page-fade w-full max-w-md rounded-2xl border border-violet-200 bg-white p-6 shadow-md sm:p-8">
        <Outlet />
      </section>
    </main>
  );
}

export default AuthLayout;
