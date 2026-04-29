import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Hash, User, Calendar, Phone, Clock, Lock, UserPlus } from "lucide-react";
import { api } from "../api";
import SmokeyBackground from "./SmokeyBackground";

const styles = `
.rf-page {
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
.rf-card {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 24rem;
  max-height: 92vh;
  padding: 2rem 2rem 1.5rem;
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
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: rgba(59, 130, 246, 0.4) transparent;
}
.rf-card::-webkit-scrollbar { width: 6px; }
.rf-card::-webkit-scrollbar-thumb {
  background: rgba(59, 130, 246, 0.35);
  border-radius: 999px;
}
.rf-card::-webkit-scrollbar-track {
  background: transparent;
}
.rf-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 0.25rem;
  letter-spacing: -0.02em;
  color: #fff;
}
.rf-subtitle {
  font-size: 0.8rem;
  color: #9ca3af;
  margin-bottom: 1.5rem;
}
.rf-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}
.rf-field {
  position: relative;
  margin-bottom: 0.85rem;
}
.rf-field-icon {
  position: absolute;
  left: 0.85rem;
  top: 50%;
  transform: translateY(-50%);
  color: rgba(255,255,255,0.35);
  pointer-events: none;
  width: 1rem;
  height: 1rem;
}
.rf-input {
  width: 100%;
  padding: 0.65rem 0.75rem 0.65rem 2.5rem;
  background: rgba(255,255,255,0.08);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 0.6rem;
  color: #f1f5f9;
  font-size: 0.875rem;
  outline: none;
  transition: border-color 0.15s, background 0.15s;
  box-sizing: border-box;
  color-scheme: dark;
}
.rf-input::placeholder { color: rgba(255,255,255,0.3); }
.rf-input:focus {
  border-color: rgba(59, 130, 246, 0.65);
  background: rgba(255,255,255,0.12);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
}
.rf-label {
  display: block;
  font-size: 0.72rem;
  color: rgba(255,255,255,0.45);
  margin-bottom: 0.3rem;
  padding-left: 0.1rem;
}
.rf-error {
  font-size: 0.8rem;
  color: #fca5a5;
  background: rgba(239,68,68,0.15);
  border: 1px solid rgba(239,68,68,0.25);
  border-radius: 0.5rem;
  padding: 0.55rem 0.85rem;
  margin-bottom: 1rem;
}
.rf-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
  padding: 0.7rem;
  margin-top: 0.25rem;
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
.rf-btn:hover:not(:disabled) {
  filter: brightness(1.08);
  transform: translateY(-1px) scale(1.02);
  box-shadow: 0 12px 32px rgba(59, 130, 246, 0.45);
}
.rf-btn:active:not(:disabled) { transform: translateY(0) scale(1.01); }
.rf-btn:disabled { opacity: 0.55; cursor: not-allowed; }
.rf-footer {
  text-align: center;
  font-size: 0.8rem;
  color: rgba(255,255,255,0.4);
  margin-top: 1.1rem;
}
.rf-footer a { color: #93c5fd; text-decoration: none; }
.rf-footer a:hover { text-decoration: underline; }
`;

const INIT = { student_id: "", name: "", dob: "", phn_no: "", age: "", password: "" };

export default function RegisterFormPage() {
  const navigate = useNavigate();
  const [form,    setForm]    = useState(INIT);
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);
  const [mouse,   setMouse]   = useState({ x: 0, y: 0 });

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMouse({ x: e.clientX - rect.left, y: rect.height - (e.clientY - rect.top) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const sid = form.student_id === "" ? null : Number(form.student_id);
    if (sid === null || Number.isNaN(sid)) {
      setError("Student ID is required and must be a number.");
      return;
    }
    setLoading(true);
    try {
      const payload = {
        student_id: sid,
        name:       form.name.trim(),
        dob:        form.dob,
        phn_no:     form.phn_no,
        age:        form.age === "" ? null : Number(form.age),
        password:   form.password,
      };
      const { data } = await api.post("/register", payload);
      if (data.success) {
        navigate("/login");
      } else {
        setError(data.error || "Registration failed");
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="rf-page" onMouseMove={handleMouseMove}>
        <SmokeyBackground color="#1E3A8A" mouse={mouse} />
        <div className="rf-card">
          <p className="rf-title">Create account</p>
          <p className="rf-subtitle">Hostel Complaint Portal</p>

          {error && <div className="rf-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="rf-row">
              <div className="rf-field">
                <label className="rf-label">Student ID</label>
                <Hash className="rf-field-icon" />
                <input
                  className="rf-input"
                  name="student_id"
                  type="number"
                  min="1"
                  step="1"
                  placeholder="e.g. 101"
                  value={form.student_id}
                  onChange={onChange}
                  required
                />
              </div>
              <div className="rf-field">
                <label className="rf-label">Age</label>
                <Clock className="rf-field-icon" />
                <input
                  className="rf-input"
                  name="age"
                  type="number"
                  min="1"
                  placeholder="e.g. 20"
                  value={form.age}
                  onChange={onChange}
                  required
                />
              </div>
            </div>

            <div className="rf-field">
              <label className="rf-label">Full name</label>
              <User className="rf-field-icon" />
              <input
                className="rf-input"
                name="name"
                type="text"
                placeholder="Your full name"
                value={form.name}
                onChange={onChange}
                required
              />
            </div>

            <div className="rf-field">
              <label className="rf-label">Date of birth</label>
              <Calendar className="rf-field-icon" />
              <input
                className="rf-input"
                name="dob"
                type="date"
                value={form.dob}
                onChange={onChange}
                required
              />
            </div>

            <div className="rf-field">
              <label className="rf-label">Phone number</label>
              <Phone className="rf-field-icon" />
              <input
                className="rf-input"
                name="phn_no"
                type="text"
                placeholder="+91 XXXXX XXXXX"
                value={form.phn_no}
                onChange={onChange}
                required
              />
            </div>

            <div className="rf-field">
              <label className="rf-label">Password</label>
              <Lock className="rf-field-icon" />
              <input
                className="rf-input"
                name="password"
                type="password"
                placeholder="Choose a password"
                value={form.password}
                onChange={onChange}
                autoComplete="new-password"
                required
              />
            </div>

            <button className="rf-btn" type="submit" disabled={loading}>
              {loading ? "Creating account…" : <><UserPlus size={16} /> Create account</>}
            </button>
          </form>

          <p className="rf-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </>
  );
}
