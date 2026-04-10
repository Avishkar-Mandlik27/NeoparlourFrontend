import React, { useEffect, useState, useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function normalizeBooking(b) {
  return {
    ...b,
    staff: b.staff
      ? b.staff
      : b.staff_name
      ? { name: b.staff_name }
      : null,
    totalPrice:
      b.totalPrice ?? b.total_price ?? b.servicePrice ?? b.service_price ?? 0,
    homeService: Boolean(b.homeService ?? b.home_service),
    services: Array.isArray(b.services)
      ? b.services
      : typeof b.services === "string"
      ? (() => {
          try {
            return JSON.parse(b.services);
          } catch {
            return [];
          }
        })()
      : [],
    appointment_at: b.appointment_at,
  };
}

export default function Charts({ salonId, token }) {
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
    activeView: "overview",
  });

  const fetchBookings = async () => {
    if (!salonId) return;
    setState((prev) => ({ ...prev, loading: true, error: "" }));

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/appointments/salon/${encodeURIComponent(salonId)}`,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );

      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        throw new Error(`Fetch failed ${res.status} ${txt}`);
      }

      const d = await res.json();

      setState((prev) => ({
        ...prev,
        bookings: Array.isArray(d.bookings) ? d.bookings.map(normalizeBooking) : [],
        loading: false,
      }));
    } catch (e) {
      console.error("Charts fetch error:", e);
      setState((prev) => ({
        ...prev,
        error: "Failed to load bookings. Please check if backend is running.",
        loading: false,
      }));
      toast.error("Failed to load bookings");
    }
  };

  useEffect(() => {
    if (!salonId) return;
    fetchBookings();
  }, [salonId, token]);

  // Stats & filtered lists
  const today = new Date().toLocaleDateString();

  const stats = useMemo(() => {
    let todayCount = 0;
    let todayRevenue = 0;
    let completedCount = 0;
    let cancelledCount = 0;
    let totalRevenue = 0;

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
          if (!isNaN(d.getTime()) && d.toLocaleDateString() === today) {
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

  const todayAllAppointments = useMemo(
    () =>
      state.bookings.filter((b) => {
        if (!b.appointment_at) return false;
        const d = new Date(b.appointment_at);
        return !isNaN(d.getTime()) && d.toLocaleDateString() === today;
      }),
    [state.bookings]
  );

  const todayRevenueAppointments = useMemo(
    () => todayAllAppointments.filter((b) => b.status === "completed"),
    [todayAllAppointments]
  );

  const completedAppointments = useMemo(
    () => state.bookings.filter((b) => b.status === "completed"),
    [state.bookings]
  );

  const cancelledAppointments = useMemo(
    () => state.bookings.filter((b) => b.status === "cancelled"),
    [state.bookings]
  );

  const getViewData = () => {
    switch (state.activeView) {
      case "today":
        return { title: "Today's Appointments", data: todayAllAppointments };
      case "today-revenue":
        return { title: "Today's Revenue (Completed)", data: todayRevenueAppointments };
      case "completed":
        return { title: "All Completed Appointments", data: completedAppointments };
      case "cancelled":
        return { title: "Cancelled Appointments", data: cancelledAppointments };
      case "total-revenue":
        return { title: "All Completed Appointments (Total Revenue)", data: completedAppointments };
      default:
        return { title: "", data: [] };
    }
  };

  const { title: viewTitle, data: viewData } = getViewData();

  // Charts data
  const daysWindow = 7;

  const bookingsByDay = useMemo(() => {
    const map = {};
    for (let i = daysWindow - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const keyISO = d.toLocaleDateString("en-CA");
      map[keyISO] = {
        label: d.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
        count: 0,
        revenue: 0,
      };
    }

    state.bookings.forEach((b) => {
      if (!b?.appointment_at || b.status !== "completed") return;
      const ad = new Date(b.appointment_at);
      if (isNaN(ad.getTime())) return;
      const key = ad.toLocaleDateString("en-CA");
      if (map[key]) {
        map[key].count += 1;
        map[key].revenue += Number(b.totalPrice ?? 0);
      }
    });

    return Object.keys(map)
      .sort()
      .map((k) => ({
        day: k,
        label: map[k].label,
        count: map[k].count,
        revenue: Math.round(map[k].revenue),
      }));
  }, [state.bookings]);

  const pieData = useMemo(() => {
    const completed = completedAppointments.length;
    const cancelled = cancelledAppointments.length;
    return [
      { name: "Completed", value: completed, fill: "#22C55E" },
      { name: "Cancelled", value: cancelled, fill: "#EF4444" },
    ];
  }, [completedAppointments, cancelledAppointments]);

  // CSV Export
  const downloadCSV = () => {
    if (!state.bookings.length) {
      toast.error("No bookings to export");
      return;
    }

    const header = ["id", "when", "status", "services", "staff", "homeService", "address", "totalPrice", "customerId"];

    const rows = state.bookings.map((b) => {
      const when = b?.appointment_at && !isNaN(new Date(b.appointment_at).getTime())
        ? new Date(b.appointment_at).toLocaleString()
        : "";

      const servicesText = Array.isArray(b.services)
        ? b.services.map((s) => s.name || s.id || s).join("|")
        : b.service || "";

      const staffText = b.staff ? b.staff.name || b.staff : "";

      return [
        b.id || "",
        when,
        b.status || "",
        servicesText,
        staffText,
        b.homeService ? "yes" : "no",
        b.address || "",
        Number(b.totalPrice ?? b.servicePrice ?? 0),
        b.user_id || "",
      ];
    });

    const csv = [header, ...rows]
      .map((r) => r.map((c) => `"${String(c || "").replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bookings_${salonId || "salon"}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    toast.success("CSV downloaded successfully");
  };

  const handlePrint = () => {
    window.print();
    toast.success("Print dialog opened");
  };

  const cancelBookingAsOwner = async (id) => {
    if (!token) {
      toast.error("Owner token required to cancel booking");
      return;
    }

    if (!window.confirm("Cancel this appointment as owner?")) return;

    const reason = prompt("Reason (optional):", "Cancelled by owner") || "Cancelled by owner";

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/appointments/cancel/owner/${id}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ reason }),
        }
      );

      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || "Cancel failed");

      toast.success("Appointment cancelled successfully");
      fetchBookings();
    } catch (e) {
      console.error(e);
      toast.error("Failed to cancel appointment");
    }
  };

  const addNote = () => {
    if (!state.noteText.trim()) {
      toast.error("Note cannot be empty");
      return;
    }

    const newNotes = [...state.notes, { id: Date.now(), text: state.noteText.trim() }];
    setState((prev) => ({ ...prev, notes: newNotes, noteText: "" }));

    try {
      localStorage.setItem(`ownerNotes_${salonId || "global"}`, JSON.stringify(newNotes));
      toast.success("Note added");
    } catch (e) {
      toast.error("Failed to save note");
    }
  };

  const deleteNote = (id) => {
    const newNotes = state.notes.filter((n) => n.id !== id);
    setState((prev) => ({ ...prev, notes: newNotes }));

    try {
      localStorage.setItem(`ownerNotes_${salonId || "global"}`, JSON.stringify(newNotes));
      toast.success("Note deleted");
    } catch (e) {
      toast.error("Failed to delete note");
    }
  };

  const renderBookingRow = (b) => {
    const appt = b?.appointment_at ? new Date(b.appointment_at) : null;
    const when = appt && !isNaN(appt.getTime())
      ? appt.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "2-digit" }) +
        " " +
        appt.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
      : "—";

    const servicesText = Array.isArray(b.services)
      ? b.services.map((s) => s.name || s.id || s).join(", ")
      : b.service || "—";

    const staffText = b.staff ? b.staff.name || b.staff : "Any";

    return (
      <tr
        key={b.id}
        className="border-b border-purple-800/30 hover:bg-purple-950/30 transition-colors"
      >
        <td className="px-4 py-3 whitespace-nowrap">{when}</td>
        <td className="px-4 py-3">{servicesText}</td>
        <td className="px-4 py-3">{staffText}</td>
        <td className="px-4 py-3 text-violet-400 font-medium">
          ₹{Number(b.totalPrice ?? 0)}
        </td>
        <td className="px-4 py-3">
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${
              b.status === "completed"
                ? "bg-emerald-500/20 text-emerald-400"
                : b.status === "cancelled"
                ? "bg-red-500/20 text-red-400"
                : "bg-purple-800/40 text-purple-200"
            }`}
          >
            {b.status || "booked"}
          </span>
        </td>
        {state.activeView === "overview" && (
          <td className="px-4 py-3">
            {b.status === "booked" ? (
              <button
                onClick={() => cancelBookingAsOwner(b.id)}
                className="px-4 py-1.5 bg-red-500/80 hover:bg-red-600 text-white text-xs rounded-lg transition-colors"
              >
                Cancel
              </button>
            ) : (
              <span className="text-purple-500 text-xs">—</span>
            )}
          </td>
        )}
      </tr>
    );
  };

  // Detail View
  if (state.activeView !== "overview") {
    const { title, data } = getViewData();

    return (
      <section className="min-h-screen bg-gradient-to-br from-[#1f0a1f] via-[#2a0d2b] to-[#180618] text-gray-100 px-4 py-8 md:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-white">{title}</h2>
            <button
              onClick={() => setState((prev) => ({ ...prev, activeView: "overview" }))}
              className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-medium rounded-2xl transition-all"
            >
              ← Back to Overview
            </button>
          </div>

          {state.loading ? (
            <div className="text-center py-12 text-purple-400">Loading...</div>
          ) : data.length === 0 ? (
            <div className="text-center py-12 text-purple-300">No matching appointments found</div>
          ) : (
            <div className="overflow-x-auto rounded-3xl border border-purple-500/20 shadow-xl bg-white/5 backdrop-blur-xl">
              <table className="w-full text-sm text-left">
                <thead className="bg-purple-950/60 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-4">When</th>
                    <th className="px-6 py-4">Services</th>
                    <th className="px-6 py-4">Staff</th>
                    <th className="px-6 py-4">Total</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-800/30">
                  {data.map(renderBookingRow)}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    );
  }

  // Main Overview
  return (
    <>
      <ToastContainer position="top-center" autoClose={4000} theme="dark" />

      <section className="min-h-screen bg-gradient-to-br from-[#1f0a1f] via-[#2a0d2b] to-[#180618] text-gray-100 px-4 py-8 md:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-white tracking-tight mb-2">Reports & Analytics</h2>
          <p className="text-purple-400 text-lg mb-10">Salon performance overview</p>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
            {/* Revenue Trend */}
            <div className="bg-white/5 backdrop-blur-2xl border border-purple-500/20 rounded-3xl p-6 shadow-xl">
              <h4 className="text-lg font-semibold text-white mb-5">Daily Revenue (Last 7 Days)</h4>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={bookingsByDay}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="label" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "none", borderRadius: "8px" }} />
                    <Line type="monotone" dataKey="revenue" stroke="#a5b4fc" strokeWidth={3} dot={{ fill: "#a5b4fc", r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Bookings by Day */}
            <div className="bg-white/5 backdrop-blur-2xl border border-purple-500/20 rounded-3xl p-6 shadow-xl">
              <h4 className="text-lg font-semibold text-white mb-5">Bookings by Day</h4>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={bookingsByDay}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="label" stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "none", borderRadius: "8px" }} />
                    <Bar dataKey="count" fill="#67e8f9" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Completion Rate */}
            <div className="bg-white/5 backdrop-blur-2xl border border-purple-500/20 rounded-3xl p-6 shadow-xl">
              <h4 className="text-lg font-semibold text-white mb-5">Completion vs Cancellation</h4>
              <div className="h-64 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: "#1f2937", border: "none", borderRadius: "8px" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5 mb-12">
            {[
              { label: "Appointments Today", value: stats.todayCount, view: "today" },
              { label: "Revenue Today", value: `₹${stats.todayRevenue}`, view: "today-revenue" },
              { label: "Completed", value: stats.completedCount, view: "completed" },
              { label: "Cancelled", value: stats.cancelledCount, view: "cancelled" },
              { label: "Total Revenue", value: `₹${stats.totalRevenue}`, view: "total-revenue" },
            ].map((stat, i) => (
              <div
                key={i}
                onClick={() => setState((prev) => ({ ...prev, activeView: stat.view }))}
                className="bg-white/5 backdrop-blur-2xl border border-purple-500/20 rounded-3xl p-6 text-center cursor-pointer hover:border-violet-400 hover:-translate-y-1 transition-all"
              >
                <div className="text-3xl font-bold text-violet-400 mb-2">{stat.value}</div>
                <div className="text-sm text-purple-300">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-4 mb-10">
            <button
              onClick={fetchBookings}
              disabled={state.loading}
              className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-2xl text-white font-medium transition-all disabled:opacity-50"
            >
              {state.loading ? "Refreshing..." : "Refresh Data"}
            </button>
            <button
              onClick={downloadCSV}
              className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-2xl text-white font-medium transition-all"
            >
              Export CSV
            </button>
            <button
              onClick={handlePrint}
              className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-2xl text-white font-medium transition-all"
            >
              Print Report
            </button>
          </div>

          {state.error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-5 py-4 rounded-2xl mb-8">
              {state.error}
            </div>
          )}

          {/* Recent Bookings */}
          <div className="mb-12">
            <h3 className="text-2xl font-semibold text-white mb-6">Recent Bookings</h3>

            {state.loading ? (
              <div className="text-center py-12 text-purple-400">Loading bookings...</div>
            ) : state.bookings.length === 0 ? (
              <div className="text-center py-12 text-purple-300">No bookings found</div>
            ) : (
              <div className="overflow-x-auto rounded-3xl border border-purple-500/20 bg-white/5 backdrop-blur-xl shadow-xl">
                <table className="w-full text-sm">
                  <thead className="bg-purple-950/60 text-xs uppercase">
                    <tr>
                      <th className="px-6 py-4 text-left">When</th>
                      <th className="px-6 py-4 text-left">Services</th>
                      <th className="px-6 py-4 text-left">Staff</th>
                      <th className="px-6 py-4 text-left">Total</th>
                      <th className="px-6 py-4 text-left">Status</th>
                      <th className="px-6 py-4 text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-purple-800/30">
                    {state.bookings
                      .slice()
                      .reverse()
                      .slice(0, 30)
                      .map(renderBookingRow)}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Owner Notes Section */}
          <div className="bg-white/5 backdrop-blur-2xl border border-purple-500/20 rounded-3xl p-8 shadow-xl">
            <h3 className="text-2xl font-semibold text-white mb-6">Owner Notes</h3>

            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <input
                value={state.noteText}
                onChange={(e) => setState((prev) => ({ ...prev, noteText: e.target.value }))}
                placeholder="Write a quick note..."
                className="flex-1 bg-white/10 border border-purple-400/30 focus:border-violet-400 text-white rounded-2xl px-5 py-3.5 focus:outline-none"
              />
              <button
                onClick={addNote}
                className="px-8 py-3.5 bg-violet-600 hover:bg-violet-700 text-white font-medium rounded-2xl transition-all"
              >
                Add Note
              </button>
            </div>

            {state.notes.length === 0 ? (
              <div className="text-center py-10 text-purple-400 italic">No notes yet. Add one above.</div>
            ) : (
              <div className="space-y-3">
                {state.notes.map((n) => (
                  <div
                    key={n.id}
                    className="flex justify-between items-center bg-purple-950/40 border border-purple-800/30 rounded-2xl px-5 py-4"
                  >
                    <span className="text-gray-200 pr-4">{n.text}</span>
                    <button
                      onClick={() => deleteNote(n.id)}
                      className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 rounded-xl text-sm transition-all"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}