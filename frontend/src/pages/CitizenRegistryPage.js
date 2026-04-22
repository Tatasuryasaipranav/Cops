import React, { useEffect, useState } from "react";
import { citizenAPI } from "../utils/api";
import { PageHeader, LoadingCenter, EmptyState } from "../components/common";
import { fmtDate } from "../components/common";

export default function CitizenRegistryPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");
      // Use the shared api instance (handles JWT from cops_token automatically)
      const res = await citizenAPI.list();
      setData(res.data.data || []);
    } catch (err) {
      console.error("Error fetching citizens:", err);
      setError(err.response?.data?.error || "Failed to load citizens. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Citizen Registry"
        subtitle="Registered citizens in the system"
        actions={
          <button className="btn btn-ghost btn-sm" onClick={fetchData}>↺ Refresh</button>
        }
      />

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: "1rem" }}>
          {error}
        </div>
      )}

      <div className="cops-card">
        {loading ? (
          <LoadingCenter />
        ) : !data.length ? (
          <EmptyState icon="👤" message="No citizens found." />
        ) : (
          <div className="table-wrap">
            <table className="cops-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Registered</th>
                </tr>
              </thead>
              <tbody>
                {data.map((c) => (
                  <tr key={c.id}>
                    <td className="monospace" style={{ fontSize: ".78rem" }}>#{c.id}</td>
                    <td>{c.name}</td>
                    <td style={{ fontSize: ".85rem" }}>{c.email}</td>
                    <td>{c.phone || "—"}</td>
                    <td>
                      <span className={`badge badge-${c.status === "APPROVED" ? "success" : "warning"}`}>
                        {c.status}
                      </span>
                    </td>
                    <td>{fmtDate(c.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
