import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";

export default function Dashboard() {
  const [stats, setStats] = useState({ total: 0, pending: 0, resolved: 0 });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setError("");
      try {
        const { data } = await api.get("/stats");
        if (data.success && !cancelled) {
          const total = data.total_complaints ?? 0;
          const pending = data.pending_complaints ?? 0;
          const resolved = Math.max(0, total - pending);
          setStats({ total, pending, resolved });
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.error || err.message || "Failed to load stats");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const cards = [
    { title: "Total complaints", value: stats.total, accent: "primary" },
    { title: "Pending", value: stats.pending, accent: "warning" },
    { title: "Resolved", value: stats.resolved, accent: "success" },
  ];

  return (
    <div>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
        <div>
          <h1 className="h3 mb-1">Dashboard</h1>
          <p className="text-muted mb-0">Overview of complaints in the hostel portal.</p>
        </div>
        <div className="d-flex gap-2 flex-wrap">
          <Link to="/complaint/new" className="btn btn-primary rounded-3 shadow-sm">
            New complaint
          </Link>
          <Link to="/complaints" className="btn btn-outline-primary rounded-3">
            View all
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-muted">Loading statistics…</p>
      ) : (
        <div className="row g-4">
          {cards.map((c) => (
            <div key={c.title} className="col-12 col-md-4">
              <div className={`card stat-card border-0 h-100`}>
                <div className="card-body">
                  <p className="text-muted small fw-semibold text-uppercase mb-2">{c.title}</p>
                  <p className={`display-6 fw-semibold mb-0 text-${c.accent}`}>{c.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
