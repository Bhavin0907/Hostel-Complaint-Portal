import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

function getStudent() {
  try {
    return JSON.parse(localStorage.getItem("student") || "null");
  } catch {
    return null;
  }
}

export default function ComplaintForm() {
  const navigate = useNavigate();
  const [complaintType, setComplaintType] = useState("");
  const [description, setDescription] = useState("");
  const [hostelId, setHostelId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [studentId, setStudentId] = useState("");

  useEffect(() => {
    const s = getStudent();
    if (s?.student_id != null) setStudentId(String(s.student_id));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    const sid = studentId === "" ? null : Number(studentId);
    const hid = hostelId === "" ? null : Number(hostelId);
    if (sid == null || Number.isNaN(sid) || hid == null || Number.isNaN(hid)) {
      setError("Valid student ID and hostel ID are required.");
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post("/complaint", {
        complaint_type: complaintType.trim(),
        description,
        student_id: sid,
        hostel_id: hid,
      });
      if (data.success) {
        setSuccess("Complaint submitted successfully.");
        setComplaintType("");
        setDescription("");
        setTimeout(() => navigate("/complaints"), 1200);
      } else {
        setError(data.error || "Could not submit complaint");
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Could not submit complaint");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-lg-8">
        <h1 className="h3 mb-4">New complaint</h1>
        <div className="card portal-card">
          <div className="card-body">
            {error && (
              <div className="alert alert-danger py-2 mb-3" role="alert">
                {error}
              </div>
            )}
            {success && (
              <div className="alert alert-success py-2 mb-3" role="alert">
                {success}
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="student_id" className="form-label">
                  Student ID
                </label>
                <input
                  id="student_id"
                  type="number"
                  min="1"
                  className="form-control rounded-3"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  required
                />
                <div className="form-text">Defaults to your account; you can adjust if needed.</div>
              </div>
              <div className="mb-3">
                <label htmlFor="hostel_id" className="form-label">
                  Hostel ID
                </label>
                <input
                  id="hostel_id"
                  type="number"
                  min="1"
                  className="form-control rounded-3"
                  value={hostelId}
                  onChange={(e) => setHostelId(e.target.value)}
                  required
                />
              </div>
              <div className="mb-3">
                <label htmlFor="complaint_type" className="form-label">
                  Complaint type
                </label>
                <input
                  id="complaint_type"
                  type="text"
                  className="form-control rounded-3"
                  value={complaintType}
                  onChange={(e) => setComplaintType(e.target.value)}
                  placeholder="e.g. Maintenance, Food, Noise"
                  required
                />
              </div>
              <div className="mb-4">
                <label htmlFor="description" className="form-label">
                  Description
                </label>
                <textarea
                  id="description"
                  className="form-control rounded-3"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary rounded-3 px-4" disabled={loading}>
                {loading ? "Submitting…" : "Submit complaint"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
