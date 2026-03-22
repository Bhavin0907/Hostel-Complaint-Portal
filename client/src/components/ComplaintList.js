import React, { useEffect, useState } from "react";
import { api } from "../api";

function statusBadge(status) {
  const s = (status || "").toString();
  if (s === "Pending") {
    return <span className="badge rounded-pill bg-warning text-dark">Pending</span>;
  }
  if (s === "Resolved") {
    return <span className="badge rounded-pill bg-success">Resolved</span>;
  }
  return <span className="badge rounded-pill bg-secondary">{s || "Unknown"}</span>;
}

export default function ComplaintList() {
  const [complaints, setComplaints] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setError("");
      try {
        const { data } = await api.get("/complaints");
        if (data.success && !cancelled) {
          setComplaints(data.complaints || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.error || err.message || "Failed to load complaints");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <h1 className="h3 mb-4">Complaints</h1>
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      {loading ? (
        <p className="text-muted">Loading complaints…</p>
      ) : complaints.length === 0 ? (
        <div className="card portal-card">
          <div className="card-body text-muted text-center py-5">No complaints yet.</div>
        </div>
      ) : (
        <div className="row g-4">
          {complaints.map((c) => (
            <div key={c.complaint_id} className="col-12">
              <div className="card complaint-card">
                <div className="card-body">
                  <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                    <h2 className="h5 mb-0">{c.complaint_type}</h2>
                    {statusBadge(c.status)}
                  </div>
                  <p className="text-muted small mb-2">
                    {c.student_name && <span>Student: {c.student_name}</span>}
                    {c.date != null && c.date !== "" && (
                      <span className="ms-2">· Date: {String(c.date)}</span>
                    )}
                  </p>
                  <p className="mb-0 text-body">{c.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
