import React, { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import "./styles/StaffHistory.css";

export default function StaffHistory() {
  const { id } = useParams();

  const [history, setHistory] = useState([]);
  const [summary, setSummary] = useState({});
  const [filter, setFilter] = useState("daily");
  const location = useLocation();
const queryParams = new URLSearchParams(location.search);
const staffName = queryParams.get("name");

  async function loadData(type = "daily") {
    try {
     const salonId = localStorage.getItem("salonId"); // ✅ ADD THIS

const res = await fetch(
  `${import.meta.env.VITE_API_URL}/api/staff/staff-history?staffId=${id}&filter=${type}&salonId=${salonId}`
);
      const d = await res.json();

      if (d.ok) {
        setHistory(d.history || []);
        setSummary(d.summary || {});
        setFilter(type);
      }
    } catch {
      alert("Failed to load history");
    }
  }

  useEffect(() => {
    loadData("daily");
  }, [id]);

  return (
    <div className="staff-history-container">
      <h2>{staffName || "Staff"} History</h2>

      {/* Filters */}
      <button onClick={() => loadData("daily")}>Daily</button>
      <button onClick={() => loadData("weekly")}>Weekly</button>
      <button onClick={() => loadData("monthly")}>Monthly</button>
      <button onClick={() => loadData("yearly")}>Yearly</button>

      {/* Summary */}
      <h3>Total Customers: {Number(summary.total_customers || 0)}</h3>
      <h3>Total Revenue: ₹{Number(summary.total_revenue || 0)}</h3>

      <hr />

      {/* History */}
      {history.map((item, i) => (
        <div key={i} style={{ marginBottom: 15 }}>
          <p><b>Customer:</b> {item.customer_name}</p>
          <p>
  <b>Service:</b>{" "}
  {Array.isArray(item.services)
    ? item.services.map(s => s.name).join(", ")
    : item.services}
</p>
          <p><b>Product:</b> {item.product_name || "-"}</p>
          <p><b>Qty:</b> {item.quantity_used || 0}</p>
          <p><b>Total:</b> ₹{item.total_price}</p>
          <p><b>Date:</b> {new Date(item.appointment_at).toLocaleString()}</p>
          <hr />
        </div>
      ))}
    </div>
  );
}