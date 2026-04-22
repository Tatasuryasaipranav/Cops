import React, { useEffect, useState } from "react";
import { csAPI, downloadBlob } from "../utils/api";
import { PageHeader, LoadingCenter, EmptyState, StatusBadge, fmtDate } from "../components/common";
import { useAuth } from "../context/AuthContext";

export default function ChargeSheets() {
  const { can } = useAuth();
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
      const res = await csAPI.list();
      setData(res.data.data || []);
    } catch (err) {
      console.error("ChargeSheet fetch error:", err);
      setError(err.response?.data?.error || "Failed to load charge sheets.");
    } finally {
      setLoading(false);
    }
  };

  const exportPDF = async (cs_id, cs_number) => {
    try {
      const res = await csAPI.exportPDF(cs_id);
      downloadBlob(res.data, `CS-${cs_number || cs_id}.pdf`);
    } catch {
      alert("PDF export failed");
    }
  };

  return (
    <div>
      <PageHeader
        title="Charge Sheets"
        subtitle="Charge sheet management and filing"
        actions={<button className="btn btn-ghost btn-sm" onClick={fetchData}>↺ Refresh</button>}
      />

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: "1rem" }}>{error}</div>
      )}

      <div className="cops-card">
        {loading ? (
          <LoadingCenter />
        ) : !data.length ? (
          <EmptyState icon="📋" message="No charge sheets found." />
        ) : (
          <div className="table-wrap">
            <table className="cops-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>FIR No.</th>
                  <th>Accused</th>
                  <th>Filed By</th>
                  <th>Filed Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.map((c) => (
                  <tr key={c.cs_id || c.id}>
                    <td className="monospace" style={{ fontSize: ".78rem" }}>#{c.cs_id || c.id}</td>
                    <td className="monospace" style={{ fontSize: ".78rem" }}>{c.fir_number || c.fir_id || "—"}</td>
                    <td>{c.accused_name || "—"}</td>
                    <td>{c.officer_name || "—"}</td>
                    <td>{fmtDate(c.filed_date)}</td>
                    <td><StatusBadge status={c.status} /></td>
                    <td>
                      {can("read") && (
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => exportPDF(c.cs_id || c.id, c.cs_number)}
                        >
                          📄 PDF
                        </button>
                      )}
                    </td>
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
