import React, { useEffect, useState, useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";

function normalizeBooking(b) {
  return {
    ...b,
    staff: b.staff ? b.staff : b.staff_name ? { name: b.staff_name } : null,
    totalPrice: b.totalPrice ?? b.total_price ?? b.servicePrice ?? b.service_price ?? 0,
    homeService: Boolean(b.homeService ?? b.home_service),
    services: Array.isArray(b.services)
      ? b.services
      : typeof b.services === "string"
        ? (() => { try { return JSON.parse(b.services); } catch { return []; } })()
        : [],
    appointment_at: b.appointment_at,
  };
}

export default function Overview({ owner, salonId, token }) {
  const [state, setState] = useState({
    bookings: [],
    loading: false,
    error: "",
    notes: (() => {
      try {
        const raw = localStorage.getItem(`ownerNotes_${salonId || "global"}`);
        return raw ? JSON.parse(raw) : [];
      } catch {
        return [];
      }
    })(),
    noteText: "",
    activeTableFilter: "all",
    range: "daily",
    currentPage: 1,
    limit: 10
  });

  const itemsPerPage = 10;

  useEffect(() => {
    if (salonId) fetchBookings();
  }, [salonId, token, state.limit]);   // ← Add state.limit here

  // Fetch Bookings
  const fetchBookings = async () => {
    if (!salonId) return;
    setState((prev) => ({ ...prev, loading: true, error: "" }));

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/appointments/salon/${encodeURIComponent(salonId)}?limit=${state.limit}`,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );

      if (!res.ok) throw new Error("Failed to fetch");

      const d = await res.json();
      setState((prev) => ({
        ...prev,
        bookings: Array.isArray(d.bookings) ? d.bookings.map(normalizeBooking) : [],
        loading: false,
      }));
    } catch (e) {
      console.error(e);
      setState((prev) => ({
        ...prev,
        error: "Failed to load bookings.",
        loading: false,
      }));
    }
  };

  useEffect(() => {
    if (salonId) fetchBookings();
  }, [salonId, token]);

  // Dynamic Bookings by Day/Week/Month/Year for Charts
  const chartData = useMemo(() => {
    const map = {};

    state.bookings.forEach((b) => {
      if (!b.appointment_at || b.status !== "completed") return;
      const d = new Date(b.appointment_at);
      if (isNaN(d.getTime())) return;

      let key = "";
      let label = "";

      switch (state.range) {
        case "daily":
          key = d.toLocaleDateString("en-CA");
          label = d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
          break;
        case "weekly":
          const week = Math.ceil(d.getDate() / 7);
          key = `${d.getFullYear()}-W${week}`;
          label = `Week ${week}`;
          break;
        case "monthly":
          key = `${d.getFullYear()}-${d.getMonth() + 1}`;
          label = d.toLocaleDateString("en-IN", { month: "short", year: "numeric" });
          break;
        case "yearly":
          key = d.getFullYear().toString();
          label = key;
          break;
        default:
          key = d.toLocaleDateString("en-CA");
          label = d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
      }

      if (!map[key]) {
        map[key] = { label, count: 0, revenue: 0 };
      }
      map[key].count += 1;
      map[key].revenue += Number(b.totalPrice ?? 0);
    });

    return Object.values(map).sort((a, b) => a.label.localeCompare(b.label));
  }, [state.bookings, state.range]);

  // Filtered + Paginated Table Data
  const filteredAndPaginatedData = useMemo(() => {
    let filtered = [...state.bookings];
    const now = new Date();

    // Range Filter
    filtered = filtered.filter((b) => {
      if (!b.appointment_at) return false;
      const d = new Date(b.appointment_at);
      if (isNaN(d.getTime())) return false;

      if (state.range === "daily") return d.toDateString() === now.toDateString();
      if (state.range === "weekly") {
        const weekNow = Math.ceil(now.getDate() / 7);
        const weekBooking = Math.ceil(d.getDate() / 7);
        return weekNow === weekBooking && d.getMonth() === now.getMonth();
      }
      if (state.range === "monthly") {
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      }
      if (state.range === "yearly") {
        return d.getFullYear() === now.getFullYear();
      }
      return true;
    });

    // Table Filter
    switch (state.activeTableFilter) {
      case "today":
        filtered = filtered.filter((b) => {
          if (!b.appointment_at) return false;
          const d = new Date(b.appointment_at);
          return d.toLocaleDateString() === now.toLocaleDateString();
        });
        break;
      case "today-revenue":
        filtered = filtered.filter((b) => b.status === "completed" &&
          new Date(b.appointment_at).toLocaleDateString() === now.toLocaleDateString());
        break;
      case "completed":
      case "total-revenue":
        filtered = filtered.filter((b) => b.status === "completed");
        break;
      case "cancelled":
        filtered = filtered.filter((b) => b.status === "cancelled");
        break;
      default:
        break;
    }

    const start = (state.currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;

    return {
      data: filtered.slice(start, end),
      totalPages: Math.ceil(filtered.length / itemsPerPage),
      totalItems: filtered.length,
    };
  }, [state.bookings, state.range, state.activeTableFilter, state.currentPage]);

  const tableTitle = useMemo(() => {
    switch (state.activeTableFilter) {
      case "today": return "Today's Appointments";
      case "today-revenue": return "Today's Completed (Revenue)";
      case "completed": return "All Completed Appointments";
      case "cancelled": return "Cancelled Appointments";
      case "total-revenue": return "All Completed (Total Revenue)";
      default: return `${state.range.charAt(0).toUpperCase() + state.range.slice(1)} Overview`;
    }
  }, [state.activeTableFilter, state.range]);

  // Stats
  const stats = useMemo(() => {
    let todayCount = 0, todayRevenue = 0, completedCount = 0, cancelledCount = 0, totalRevenue = 0;
    const now = new Date();

    state.bookings.forEach((b) => {
      const rev = Number(b.totalPrice ?? 0);
      if (b.status === "cancelled") {
        cancelledCount++;
        return;
      }
      if (b.status === "completed") {
        completedCount++;
        totalRevenue += rev;
        if (b.appointment_at) {
          const d = new Date(b.appointment_at);
          if (d.toLocaleDateString() === now.toLocaleDateString()) {
            todayCount++;
            todayRevenue += rev;
          }
        }
      }
    });

    return {
      todayCount,
      todayRevenue: Math.round(todayRevenue),
      completedCount,
      cancelledCount,
      totalRevenue: Math.round(totalRevenue),
    };
  }, [state.bookings]);

  // Pie Data
  const pieData = useMemo(() => [
    { name: "Completed", value: state.bookings.filter(b => b.status === "completed").length },
    { name: "Cancelled", value: state.bookings.filter(b => b.status === "cancelled").length },
  ], [state.bookings]);

  // Notes
  const addNote = () => {
    if (!state.noteText.trim()) return;
    const newNotes = [...state.notes, { id: Date.now(), text: state.noteText.trim() }];
    setState((prev) => ({ ...prev, notes: newNotes, noteText: "" }));
    try { localStorage.setItem(`ownerNotes_${salonId || "global"}`, JSON.stringify(newNotes)); } catch { }
  };

  const deleteNote = (id) => {
    const newNotes = state.notes.filter((n) => n.id !== id);
    setState((prev) => ({ ...prev, notes: newNotes }));
    try { localStorage.setItem(`ownerNotes_${salonId || "global"}`, JSON.stringify(newNotes)); } catch { }
  };

  const renderRow = (b) => {
    const appt = b?.appointment_at ? new Date(b.appointment_at) : null;
    const when = appt && !isNaN(appt.getTime())
      ? appt.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "2-digit" }) +
      " " + appt.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
      : "—";

    const servicesText = Array.isArray(b.services)
      ? b.services.map((s) => s.name || s.id || s).join(", ")
      : b.service || "—";

    const staffText = b.staff ? b.staff.name || b.staff : "Any";

    return (
      <tr key={b.id} className="border-b border-purple-800/30 hover:bg-purple-950/30 transition-colors">
        <td className="px-4 py-3">{when}</td>
        <td className="px-4 py-3">{servicesText}</td>
        <td className="px-4 py-3">{staffText}</td>
        <td className="px-4 py-3 text-[#FA891A] font-medium">₹{Number(b.totalPrice ?? 0)}</td>
        <td className="px-4 py-3">
          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${b.status === "completed" ? "bg-[#22C55E]/20 text-[#22C55E]" :
            b.status === "cancelled" ? "bg-[#E60A0D]/20 text-[#E60A0D]" :
              "bg-purple-800/40 text-purple-200"
            }`}>
            {b.status}
          </span>
        </td>
        <td className="px-4 py-3">
          {b.status === "booked" ? (
            <button
              onClick={() => cancelBookingAsOwner(b.id)}
              className="px-3 py-1.5 bg-[#E60A0D]/80 hover:bg-[#E60A0D] text-white text-xs rounded-lg transition-colors"
            >
              Cancel
            </button>
          ) : (
            <span className="text-purple-500 text-xs">—</span>
          )}
        </td>
      </tr>
    );
  };

  const cancelBookingAsOwner = async (id) => {
    if (!token) return alert("Owner token required.");
    if (!confirm("Cancel this appointment?")) return;
    const reason = prompt("Reason (optional):", "Cancelled by owner") || "Cancelled by owner";
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/appointments/cancel/owner/${id}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ reason }),
        }
      );
      if (res.ok) {
        fetchBookings();
        alert("Booking cancelled.");
      } else {
        alert("Failed to cancel.");
      }
    } catch (e) {
      console.error(e);
      alert("Cancel failed.");
    }
  };

  return (
    <section className="min-h-screen  bg-gradient-to-b from-[#371238] to-[#2a0d2b] rounded-2xl text-gray-100 px-4 py-6 md:px-8 md:py-10">
      <div className="max-w-7xl mx-auto">

        {/* Range Filter */}
        {/* Range Filter */}
        <div className="flex flex-wrap gap-3 mb-8">
          {[
            { label: "Daily", value: "daily", limit: 7 },
            { label: "Weekly", value: "weekly", limit: 7 },
            { label: "Monthly", value: "monthly", limit: 30 },
            { label: "Yearly", value: "yearly", limit: 365 },
          ].map((item) => (
            <button
              key={item.value}
              onClick={() => setState((prev) => ({
                ...prev,
                range: item.value,
                currentPage: 1,
                limit: item.limit   // ← Send different limit based on selection
              }))}
              className={`px-6 py-2.5 rounded-2xl font-medium transition-all ${state.range === item.value
                ? "bg-[#FA891A] text-black shadow-md"
                : "bg-[#2a0d2b] hover:bg-purple-900 text-purple-200"
                }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Charts Grid - Dynamic based on range */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
          <div className="bg-[#FCEBFF]/8 backdrop-blur-sm border border-purple-700/30 rounded-xl p-5 shadow-lg">
            <h4 className="text-lg font-semibold text-white mb-4">
              Revenue Trend ({state.range})
            </h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#4b5563" />
                  <XAxis dataKey="label" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip />
                  <Line type="monotone" dataKey="revenue" stroke="#FA891A" strokeWidth={2.5} dot={{ fill: "#FA891A", r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-[#FCEBFF]/8 backdrop-blur-sm border border-purple-700/30 rounded-xl p-5 shadow-lg">
            <h4 className="text-lg font-semibold text-white mb-4">
              Bookings Trend ({state.range})
            </h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#4b5563" />
                  <XAxis dataKey="label" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip />
                  <Bar dataKey="count" fill="#22C55E" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-[#FCEBFF]/8 backdrop-blur-sm border border-purple-700/30 rounded-xl p-5 shadow-lg">
            <h4 className="text-lg font-semibold text-white mb-4">Completed vs Cancelled</h4>
            <div className="h-64 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" outerRadius={80} label>
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? "#22C55E" : "#E60A0D"} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Quick Stats + Refresh */}
        <div className="flex flex-col lg:flex-row gap-6 mb-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 flex-1">
            {[
              { label: "Appointments Today", value: stats.todayCount, filter: "today" },
              { label: "Revenue Today", value: `₹${stats.todayRevenue}`, filter: "today-revenue" },
              { label: "Completed", value: stats.completedCount, filter: "completed" },
              { label: "Cancelled", value: stats.cancelledCount, filter: "cancelled" },
              { label: "Total Revenue", value: `₹${stats.totalRevenue}`, filter: "total-revenue" },
            ].map((stat, i) => (
              <div
                key={i}
                onClick={() => setState((prev) => ({ ...prev, activeTableFilter: stat.filter, currentPage: 1 }))}
                className={`bg-[#FCEBFF]/8 border border-purple-700/30 rounded-xl p-5 text-center cursor-pointer hover:bg-purple-900/30 transition-all ${state.activeTableFilter === stat.filter ? "ring-2 ring-[#FA891A]" : ""
                  }`}
              >
                <div className="text-3xl font-bold text-[#FA891A]">{stat.value}</div>
                <div className="text-xs text-purple-300 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>

          <button
            onClick={fetchBookings}
            disabled={state.loading}
            className="self-start px-6 py-3 bg-[#FA891A] hover:bg-orange-500 text-black font-medium rounded-2xl transition-all disabled:opacity-70"
          >
            {state.loading ? "Refreshing..." : "Refresh Data"}
          </button>
        </div>

        {/* Table with Pagination */}
        <div className="mb-12">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-white">{tableTitle}</h3>
            {state.activeTableFilter !== "all" && (
              <button
                onClick={() => setState((prev) => ({ ...prev, activeTableFilter: "all", currentPage: 1 }))}
                className="text-sm text-purple-400 hover:text-white underline"
              >
                Show All
              </button>
            )}
          </div>

          {state.loading ? (
            <div className="text-center py-12 text-purple-400">Loading...</div>
          ) : filteredAndPaginatedData.data.length === 0 ? (
            <div className="text-center py-12 text-purple-300">No matching bookings found</div>
          ) : (
            <>
              <div className="overflow-x-auto rounded-xl border border-purple-700/30 shadow-lg">
                <table className="w-full text-sm text-left text-gray-200 min-w-[900px]">
                  <thead className="text-xs uppercase bg-purple-950/60">
                    <tr>
                      <th className="px-4 py-3">When</th>
                      <th className="px-4 py-3">Services</th>
                      <th className="px-4 py-3">Staff</th>
                      <th className="px-4 py-3">Total</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>{filteredAndPaginatedData.data.map(renderRow)}</tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex justify-center gap-6 mt-6">
                <button
                  onClick={() => setState((prev) => ({ ...prev, currentPage: Math.max(1, prev.currentPage - 1) }))}
                  disabled={state.currentPage === 1}
                  className="px-6 py-2 bg-purple-800 hover:bg-purple-700 disabled:opacity-50 rounded-lg"
                >
                  Previous
                </button>
                <span className="text-purple-300 self-center">
                  Page {state.currentPage} of {filteredAndPaginatedData.totalPages}
                </span>
                <button
                  onClick={() => setState((prev) => ({ ...prev, currentPage: prev.currentPage + 1 }))}
                  disabled={state.currentPage >= filteredAndPaginatedData.totalPages}
                  className="px-6 py-2 bg-purple-800 hover:bg-purple-700 disabled:opacity-50 rounded-lg"
                >
                  Next
                </button>
              </div>
            </>
          )}
        </div>

        {/* Owner Notes */}
        <div className="bg-[#FCEBFF]/8 backdrop-blur-sm border border-purple-700/30 rounded-xl p-6">
          <h3 className="text-xl font-semibold text-white mb-4">Owner Notes</h3>
          <div className="flex flex-col sm:flex-row gap-3 mb-5">
            <input
              value={state.noteText}
              onChange={(e) => setState((prev) => ({ ...prev, noteText: e.target.value }))}
              placeholder="Write a note..."
              className="flex-1 bg-[#371238] border border-purple-600 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#FA891A]"
            />
            <button onClick={addNote} className="px-6 py-2.5 bg-[#FA891A] hover:bg-orange-600 text-white font-medium rounded-lg">
              Add Note
            </button>
          </div>

          {state.notes.length === 0 ? (
            <div className="text-purple-400 text-center py-6 italic">No notes yet</div>
          ) : (
            <ul className="space-y-3">
              {state.notes.map((n) => (
                <li key={n.id} className="flex justify-between items-center bg-purple-950/30 border border-purple-800/40 rounded-lg px-4 py-3">
                  <span>{n.text}</span>
                  <button onClick={() => deleteNote(n.id)} className="px-3 py-1.5 bg-[#E60A0D]/70 hover:bg-[#E60A0D] text-white text-sm rounded-lg">
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}