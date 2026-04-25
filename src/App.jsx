import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import AuthLayout from "./layouts/AuthLayout";
import MainLayout from "./layouts/MainLayout";

// Auth pages
import ForgotPassword from "./pages/ForgotPassword";
import Login          from "./pages/Login";
import ResetPassword  from "./pages/ResetPassword";
import Signup         from "./pages/Signup";

// Protected pages
import DashboardPage   from "./pages/DashboardPage";
import DatasourceForm  from "./pages/DatasourceForm";
import DatasourceList  from "./pages/DatasourceList";
import ProjectForm     from "./pages/ProjectForm";
import ProjectsList    from "./pages/ProjectsList";
import UserForm        from "./pages/UserForm";
import UsersList       from "./pages/UsersList";

function App() {
  return (
    <Routes>
      {/* ── Auth pages ─────────────────────────────────────────────────────── */}
      <Route element={<AuthLayout />}>
        <Route path="/login"                    element={<Login />} />
        <Route path="/signup"                   element={<Signup />} />
        <Route path="/forgot-password"          element={<ForgotPassword />} />
        <Route path="/reset-password/:token"    element={<ResetPassword />} />
      </Route>

      {/* ── Protected pages ────────────────────────────────────────────────── */}
      <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
        <Route path="/dashboard"               element={<DashboardPage />} />

        {/* Users */}
        <Route path="/users"                   element={<UsersList />} />
        <Route path="/users/new"               element={<UserForm />} />
        <Route path="/users/:id/edit"          element={<UserForm />} />

        {/* Projects */}
        <Route path="/projects"                element={<ProjectsList />} />
        <Route path="/projects/new"            element={<ProjectForm />} />
        <Route path="/projects/:id/edit"       element={<ProjectForm />} />

        {/* Datasources */}
        <Route path="/datasources"             element={<DatasourceList />} />
        <Route path="/datasources/new"         element={<DatasourceForm />} />
        <Route path="/datasources/:id/edit"    element={<DatasourceForm />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
