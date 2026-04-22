import React, { useEffect, useState } from "react";
import { seizureAPI } from "../utils/api";
import { PageHeader, LoadingCenter, EmptyState, StatusBadge, fmtDate } from "../components/common";

export default function SeizurePage() {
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
      const res = await seizureAPI.list();
      setData(res.data.data || []);
    } catch (err) {
      console.error("Seizure fetch error:", err);
      setError(err.response?.data?.error || "Failed to load seizure records.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Property Seizure"
        subtitle="Seized property and evidence management"
        actions={<button className="btn btn-ghost btn-sm" onClick={fetchData}>↺ Refresh</button>}
      />

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: "1rem" }}>{error}</div>
      )}

      <div className="cops-card">
        {loading ? (
          <LoadingCenter />
        ) : !data.length ? (
          <EmptyState icon="🔒" message="No seizure records found." />
        ) : (
          <div className="table-wrap">
            <table className="cops-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Item Name</th>
                  <th>FIR No.</th>
                  <th>Location Found</th>
                  <th>Seized By</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.map((s) => (
                  <tr key={s.seizure_id || s.id}>
                    <td className="monospace" style={{ fontSize: ".78rem" }}>#{s.seizure_id || s.id}</td>
                    <td>{s.item_name || "—"}</td>
                    <td className="monospace" style={{ fontSize: ".78rem" }}>{s.fir_number || s.fir_id || "—"}</td>
                    <td>{s.location || "—"}</td>
                    <td>{s.officer_name || "—"}</td>
                    <td>{fmtDate(s.seized_at || s.created_at)}</td>
                    <td><StatusBadge status={s.status} /></td>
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
