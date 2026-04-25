import { useDispatch, useSelector } from "react-redux";
import { Outlet, useNavigate } from "react-router-dom";
import { logoutUser } from "../features/auth/authSlice";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { ToastProvider } from "../components/Toast";

function MainLayout() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate("/login", { replace: true });
  };

  return (
    <ToastProvider>
      <div className="app-layout">
        <Sidebar />
        <div className="main-area">
          <Navbar user={user} onLogout={handleLogout} />
          <main className="page-content">
            <Outlet />
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}

export default MainLayout;
