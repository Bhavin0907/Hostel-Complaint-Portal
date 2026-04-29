import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { User, Lock, ArrowRight } from "lucide-react";
import { api } from "../api";
import SmokeyBackground from "./SmokeyBackground";

const styles = `
.lf-page {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(ellipse 120% 80% at 10% -20%, rgba(30, 58, 138, 0.5), transparent 52%),
    radial-gradient(ellipse 90% 60% at 90% 100%, rgba(59, 130, 246, 0.15), transparent 48%),
    linear-gradient(165deg, #0b0f1a 0%, #0f172a 45%, #0b0f1a 100%);
  overflow: hidden;
  z-index: 1000;
}
.lf-card {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 22rem;
  padding: 2.25rem 2rem;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.14);
  border-radius: 1.125rem;
  box-shadow:
    0 25px 50px rgba(0,0,0,0.55),
    0 0 40px rgba(59, 130, 246, 0.12),
    inset 0 1px 0 rgba(255,255,255,0.08);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  color: #f1f5f9;
}
.lf-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 0.25rem;
  letter-spacing: -0.02em;
  color: #fff;
}
.lf-subtitle {
  font-size: 0.8rem;
  color: #9ca3af;
  margin-bottom: 1.75rem;
}
.lf-field {
  position: relative;
  margin-bottom: 1rem;
}
.lf-field-icon {
  position: absolute;
  left: 0.85rem;
  top: 50%;
  transform: translateY(-50%);
  color: rgba(255,255,255,0.35);
  pointer-events: none;
  width: 1rem;
  height: 1rem;
}
.lf-input {
  width: 100%;
  padding: 0.65rem 0.85rem 0.65rem 2.5rem;
  background: rgba(255,255,255,0.08);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 0.6rem;
  color: #f1f5f9;
  font-size: 0.875rem;
  outline: none;
  transition: border-color 0.15s, background 0.15s;
  box-sizing: border-box;
}
.lf-input::placeholder { color: rgba(255,255,255,0.3); }
.lf-input:focus {
  border-color: rgba(59, 130, 246, 0.65);
  background: rgba(255,255,255,0.12);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
}
.lf-hint {
  font-size: 0.72rem;
  color: rgba(255,255,255,0.35);
  margin-top: 0.3rem;
}
.lf-error {
  font-size: 0.8rem;
  color: #fca5a5;
  background: rgba(239,68,68,0.15);
  border: 1px solid rgba(239,68,68,0.25);
  border-radius: 0.5rem;
  padding: 0.55rem 0.85rem;
  margin-bottom: 1rem;
}
.lf-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
  padding: 0.7rem;
  margin-top: 0.5rem;
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  border: none;
  border-radius: 0.625rem;
  color: #fff;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(59, 130, 246, 0.38);
  transition: filter 0.18s ease, transform 0.18s ease, box-shadow 0.18s ease;
}
.lf-btn:hover:not(:disabled) {
  filter: brightness(1.08);
  transform: translateY(-1px) scale(1.02);
  box-shadow: 0 12px 32px rgba(59, 130, 246, 0.45);
}
.lf-btn:active:not(:disabled) { transform: translateY(0) scale(1.01); }
.lf-btn:disabled { opacity: 0.55; cursor: not-allowed; }
.lf-footer {
  text-align: center;
  font-size: 0.8rem;
  color: rgba(255,255,255,0.4);
  margin-top: 1.25rem;
}
.lf-footer a { color: #93c5fd; text-decoration: none; }
.lf-footer a:hover { text-decoration: underline; }
`;

export default function LoginFormPage() {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("");
  const [password,   setPassword]   = useState("");
  const [error,      setError]      = useState("");
  const [loading,    setLoading]    = useState(false);
  const [mouse,      setMouse]      = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMouse({ x: e.clientX - rect.left, y: rect.height - (e.clientY - rect.top) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const trimmed = identifier.trim();
    if (!trimmed) { setError("Enter your student ID or full name."); return; }
    setLoading(true);
    try {
      const payload = { password };
      if (/^\d+$/.test(trimmed)) payload.student_id = parseInt(trimmed, 10);
      else payload.username = trimmed;

      const { data } = await api.post("/login", payload);
      if (data.success) {
        localStorage.setItem("student", JSON.stringify(data.student));
        navigate("/dashboard");
      } else {
        setError(data.error || "Login failed");
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="lf-page" onMouseMove={handleMouseMove}>
        <SmokeyBackground color="#1E3A8A" mouse={mouse} />
        <div className="lf-card">
          <p className="lf-title">Welcome back</p>
          <p className="lf-subtitle">Hostel Complaint Portal</p>

          {error && <div className="lf-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="lf-field">
              <User className="lf-field-icon" />
              <input
                className="lf-input"
                type="text"
                placeholder="Student ID or full name"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                autoComplete="username"
                required
              />
              <p className="lf-hint">e.g. 101 or Kavinn Premesh</p>
            </div>

            <div className="lf-field">
              <Lock className="lf-field-icon" />
              <input
                className="lf-input"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            <button className="lf-btn" type="submit" disabled={loading}>
              {loading ? "Signing in…" : <>Sign in <ArrowRight size={16} /></>}
            </button>
          </form>

          <p className="lf-footer">
            No account? <Link to="/register">Register</Link>
          </p>
        </div>
      </div>
    </>
  );
}
