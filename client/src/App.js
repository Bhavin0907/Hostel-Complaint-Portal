import React, { useMemo } from "react";
import { BrowserRouter, Routes, Route, Navigate, NavLink, useNavigate, useLocation } from "react-router-dom";
import { LayoutDashboard, FilePlus2, List } from "lucide-react";
import LoginFormPage from "./components/LoginForm";
import RegisterFormPage from "./components/RegisterForm";
import Dashboard from "./components/Dashboard";
import ComplaintForm from "./components/ComplaintForm";
import ComplaintList from "./components/ComplaintList";
import NavBar from "./components/NavBar";

function isLoggedIn() {
  return !!localStorage.getItem("student");
}

function ProtectedRoute({ children }) {
  if (!isLoggedIn()) return <Navigate to="/login" replace />;
  return children;
}

function PublicOnly({ children }) {
  if (isLoggedIn()) return <Navigate to="/dashboard" replace />;
  return children;
}

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const loggedIn = isLoggedIn();

  const navItems = useMemo(
    () => [
      { name: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
      { name: "New Complaint", url: "/complaint/new", icon: FilePlus2 },
      { name: "Complaints", url: "/complaints", icon: List },
    ],
    []
  );

  const logout = () => {
    localStorage.removeItem("student");
    navigate("/login");
  };

  if (loggedIn) {
    return (
      <header className="portal-header">
        <div className="container d-flex flex-wrap align-items-center justify-content-between gap-2 py-3">
          <NavLink className="navbar-brand portal-brand-link text-decoration-none mb-0" to="/dashboard">
            Hostel Complaint Portal
          </NavLink>
          <button type="button" className="btn btn-outline-secondary btn-sm" onClick={logout}>
            Logout
          </button>
        </div>
        <NavBar
          items={navItems}
          currentPath={location.pathname}
          onItemClick={(item) => navigate(item.url)}
        />
      </header>
    );
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-dark portal-public-nav shadow-sm">
      <div className="container">
        <NavLink className="navbar-brand" to="/login">
          Hostel Complaint Portal
        </NavLink>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#nav"
          aria-controls="nav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="nav">
          <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-2">
            <li className="nav-item">
              <NavLink className="nav-link" to="/login">
                Login
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/register">
                Register
              </NavLink>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <div className="container app-main">
        <Routes>
          <Route path="/" element={<Navigate to={isLoggedIn() ? "/dashboard" : "/login"} replace />} />
          <Route
            path="/login"
            element={
              <PublicOnly>
                <LoginFormPage />
              </PublicOnly>
            }
          />
          <Route
            path="/register"
            element={
              <PublicOnly>
                <RegisterFormPage />
              </PublicOnly>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/complaint/new"
            element={
              <ProtectedRoute>
                <ComplaintForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/complaints"
            element={
              <ProtectedRoute>
                <ComplaintList />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
