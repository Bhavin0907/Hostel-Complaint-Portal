import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    student_id: "",
    name: "",
    dob: "",
    phn_no: "",
    age: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const sid =
        form.student_id === "" ? null : Number(form.student_id);
      if (sid === null || Number.isNaN(sid)) {
        setError("Student ID is required and must be a number.");
        setLoading(false);
        return;
      }
      const payload = {
        student_id: sid,
        name: form.name.trim(),
        dob: form.dob,
        phn_no: form.phn_no,
        age: form.age === "" ? null : Number(form.age),
        password: form.password,
      };
      const { data } = await api.post("/register", payload);
      if (data.success) {
        navigate("/login");
      } else {
        setError(data.error || "Registration failed");
      }
    } catch (err) {
      const msg = err.response?.data?.error || err.message || "Registration failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-md-8 col-lg-6">
        <div className="card portal-card">
          <div className="card-body p-4">
            <h1 className="h4 mb-4 text-center">Register</h1>
            {error && (
              <div className="alert alert-danger py-2" role="alert">
                {error}
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="student_id" className="form-label">
                  Student ID
                </label>
                <input
                  id="student_id"
                  name="student_id"
                  type="number"
                  min="1"
                  step="1"
                  className="form-control rounded-3"
                  value={form.student_id}
                  onChange={onChange}
                  required
                  placeholder="Your registration number"
                />
              </div>
              <div className="mb-3">
                <label htmlFor="name" className="form-label">
                  Full name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  className="form-control rounded-3"
                  value={form.name}
                  onChange={onChange}
                  required
                />
              </div>
              <div className="mb-3">
                <label htmlFor="dob" className="form-label">
                  Date of birth
                </label>
                <input
                  id="dob"
                  name="dob"
                  type="date"
                  className="form-control rounded-3"
                  value={form.dob}
                  onChange={onChange}
                  required
                />
              </div>
              <div className="mb-3">
                <label htmlFor="phn_no" className="form-label">
                  Phone number
                </label>
                <input
                  id="phn_no"
                  name="phn_no"
                  type="text"
                  className="form-control rounded-3"
                  value={form.phn_no}
                  onChange={onChange}
                  required
                />
              </div>
              <div className="mb-3">
                <label htmlFor="age" className="form-label">
                  Age
                </label>
                <input
                  id="age"
                  name="age"
                  type="number"
                  min="1"
                  className="form-control rounded-3"
                  value={form.age}
                  onChange={onChange}
                  required
                />
              </div>
              <div className="mb-4">
                <label htmlFor="password" className="form-label">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  className="form-control rounded-3"
                  value={form.password}
                  onChange={onChange}
                  required
                  autoComplete="new-password"
                />
              </div>
              <button type="submit" className="btn btn-primary w-100 rounded-3 py-2" disabled={loading}>
                {loading ? "Creating account…" : "Register"}
              </button>
            </form>
            <p className="text-center mt-4 mb-0 text-muted small">
              Already have an account? <Link to="/login">Login</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
