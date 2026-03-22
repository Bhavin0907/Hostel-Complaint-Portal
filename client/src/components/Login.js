import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";

export default function Login() {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const trimmed = identifier.trim();
    if (!trimmed) {
      setError("Enter your student ID or full name.");
      return;
    }
    setLoading(true);
    try {
      const payload = { password };
      if (/^\d+$/.test(trimmed)) {
        payload.student_id = parseInt(trimmed, 10);
      } else {
        payload.username = trimmed;
      }
      const { data } = await api.post("/login", payload);
      if (data.success) {
        localStorage.setItem("student", JSON.stringify(data.student));
        navigate("/dashboard");
      } else {
        setError(data.error || "Login failed");
      }
    } catch (err) {
      const msg = err.response?.data?.error || err.message || "Login failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-md-8 col-lg-5">
        <div className="card portal-card">
          <div className="card-body p-4">
            <h1 className="h4 mb-4 text-center">Login</h1>
            {error && (
              <div className="alert alert-danger py-2" role="alert">
                {error}
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="identifier" className="form-label">
                  Student ID or full name
                </label>
                <input
                  id="identifier"
                  type="text"
                  className="form-control rounded-3"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                  autoComplete="username"
                  placeholder="e.g. 101 or Kavinn Premesh"
                />
                <div className="form-text">
                  Use the same student ID you registered with, or your exact full name.
                </div>
              </div>
              <div className="mb-4">
                <label htmlFor="password" className="form-label">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  className="form-control rounded-3"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
              </div>
              <button type="submit" className="btn btn-primary w-100 rounded-3 py-2" disabled={loading}>
                {loading ? "Signing in…" : "Login"}
              </button>
            </form>
            <p className="text-center mt-4 mb-0 text-muted small">
              No account? <Link to="/register">Register</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
