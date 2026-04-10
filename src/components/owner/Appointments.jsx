import React, { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function formatDateTimeIST(date) {
  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export default function OwnerAppointments({ salonId }) {
  const [state, setState] = useState({
    appointments: [],
    usersMap: {},
    staffList: [],
  });

  const token = localStorage.getItem("ownerToken");

  useEffect(() => {
    if (!salonId) return;

    fetchBookings();
    fetchUsersMap();
    fetchStaff();

    const interval = setInterval(() => {
      fetchBookings();
    }, 10000);

    return () => clearInterval(interval);
  }, [salonId]);

  const fetchStaff = async () => {
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/staff/${encodeURIComponent(salonId)}`
      );
      const d = await res.json();
      if (d.staff) {
        setState((prev) => ({ ...prev, staffList: d.staff }));
      }
    } catch (e) {
      console.error("Failed to load staff", e);
    }
  };

  const fetchBookings = async () => {
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/appointments/salon/${encodeURIComponent(salonId)}`
      );
      const d = await res.json();
      setState((prev) => ({
        ...prev,
        appointments: d.ok ? d.bookings || [] : [],
      }));
    } catch (e) {
      console.error("Failed to load bookings", e);
      setState((prev) => ({ ...prev, appointments: [] }));
    }
  };

  const fetchUsersMap = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/users`);
      if (!res.ok) return;
      const d = await res.json();
      if (!d.ok || !Array.isArray(d.users)) return;

      const map = {};
      d.users.forEach((u) => {
        map[u.id] = u.full_name || u.fullName || u.name || u.mobile || u.id;
      });
      setState((prev) => ({ ...prev, usersMap: map }));
    } catch (e) {
      // silent fail
    }
  };

  const updateBookingLocally = (updated) => {
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((p) =>
        p.id === updated.id ? updated : p
      ),
    }));
  };

  const staffDisplay = (staff) => {
    if (!staff) return "Any";
    if (typeof staff === "string") return staff;
    if (typeof staff === "object" && staff !== null)
      return staff.name || staff.id || "Staff";
    return "Staff";
  };

  const servicesDisplay = (appt) => {
    const s = appt.services ?? appt.service;
    if (!s) return "—";
    if (Array.isArray(s)) {
      return s
        .map((it) =>
          typeof it === "object" && it !== null ? it.name || it.id : String(it)
        )
        .join(" + ");
    }
    return typeof s === "object" ? s.name || "Service" : String(s);
  };

  const customerDisplay = (a) =>
    a.customer_name || a.user_name || state.usersMap[a.user_id] || "Guest";

  const cancelBooking = async (id) => {
    if (!window.confirm("Cancel this appointment?")) return;

    const reason = prompt("Reason (optional)") || "No reason provided";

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
      const d = await res.json();

      if (!res.ok) {
        toast.error(d.error || "Cancel failed");
        return;
      }

      if (d.booking) updateBookingLocally(d.booking);
      else fetchBookings();

      toast.success("Appointment cancelled successfully");
    } catch (e) {
      console.error(e);
      toast.error("Failed to cancel appointment");
    }
  };

  const rescheduleBooking = async (id) => {
    const date = prompt("Enter new date (YYYY-MM-DD), e.g. 2026-01-25");
    if (!date) return;

    const time = prompt("Enter new time (HH:MM AM/PM), e.g. 12:45 PM");
    if (!time) return;

    const datetimeString = `${date} ${time}`;
    const parsedDate = new Date(datetimeString);

    if (isNaN(parsedDate.getTime())) {
      toast.error("Invalid date/time format");
      return;
    }

    const iso = parsedDate.toISOString();
    const reason = prompt("Reason for reschedule (optional)") || "";

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/appointments/reschedule/${id}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ appointment_at: iso, reason }),
        }
      );

      const d = await res.json();
      if (!res.ok) {
        toast.error(d.error || "Reschedule failed");
        return;
      }

      if (d.booking) updateBookingLocally(d.booking);
      else fetchBookings();

      toast.success("Appointment rescheduled successfully");
    } catch (e) {
      console.error(e);
      toast.error("Failed to reschedule appointment");
    }
  };

  const sendReminderNow = async (id) => {
    if (!window.confirm("Send reminder now?")) return;

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/reminders/send-now/${id}`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const d = await res.json();

      if (!res.ok) {
        toast.error(d.error || "Failed to send reminder");
        return;
      }

      toast.success("Reminder sent successfully");
    } catch (e) {
      console.error(e);
      toast.error("Failed to send reminder");
    }
  };

  const assignStaff = async (bookingId, staffId) => {
    if (!staffId) return;

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/appointments/assign-staff/${bookingId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ staff_id: staffId }),
        }
      );

      const d = await res.json();
      if (!res.ok) {
        toast.error(d.error || "Failed to assign staff");
        return;
      }

      toast.success("Staff assigned successfully");
      fetchBookings();
    } catch (e) {
      console.error(e);
      toast.error("Failed to assign staff");
    }
  };

  const getAvailableStaff = (booking) => {
    const start = new Date(booking.appointment_at);
    const end = new Date(start.getTime() + (booking.service_duration || 0) * 60000);

    return state.staffList.filter((staff) => {
      const busy = state.appointments.find((appt) => {
        if (!appt.staff_name) return false;
        if (appt.staff_name !== staff.name) return false;

        const s = new Date(appt.appointment_at);
        const e = new Date(s.getTime() + (appt.service_duration || 0) * 60000);

        return start < e && end > s;
      });

      return !busy;
    });
  };

  return (
    <>
      <ToastContainer
        position="top-center"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="dark"
      />

      <section className="min-h-screen rounded-2xl  bg-gradient-to-b from-[#371238] to-[#2a0d2b] text-gray-100 px-4 py-8 md:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-10">
            <div>
              <h2 className="text-4xl font-bold text-white tracking-tight">Salon Appointments</h2>
              <p className="text-purple-400 mt-2 text-lg">Manage all customer bookings</p>
            </div>
          </div>

          {state.appointments.length === 0 ? (
            <div className="text-center py-20 bg-white/5 backdrop-blur-xl rounded-3xl border border-purple-500/20">
              <div className="text-6xl mb-6">📅</div>
              <h3 className="text-2xl text-white font-medium">No appointments scheduled</h3>
              <p className="text-purple-400 mt-2">New bookings will appear here automatically</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {state.appointments.map((a) => {
                const start = new Date(a.appointment_at);
                const duration = Number(a.service_duration || 0);
                const end = new Date(start.getTime() + duration * 60000);

                const isHomeService =
                  a.home_service === true ||
                  a.home_service === "t" ||
                  a.home_service === "true";

                return (
                  <div
                    key={a.id}
                    className="bg-white/5 backdrop-blur-2xl border border-purple-500/20 hover:border-purple-400/40 rounded-3xl p-6 transition-all hover:-translate-y-1 flex flex-col h-full"
                  >
                    <div className="flex-1 space-y-4">
                      <div>
                        <h3 className="text-xl font-semibold text-white leading-tight">
                          {servicesDisplay(a)}
                        </h3>
                        <p className="text-purple-400 text-sm mt-1">
                          {formatDateTimeIST(start)} — {formatDateTimeIST(end)}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                        <div>
                          <span className="text-purple-400">Customer:</span>
                          <div className="text-white mt-0.5 font-medium">
                            {customerDisplay(a)}
                          </div>
                        </div>

                        <div>
                          <span className="text-purple-400">Staff:</span>
                          <div className="text-white mt-0.5">
                            {a.staff_name || "Not Assigned"}
                          </div>
                        </div>

                        <div>
                          <span className="text-purple-400">Total:</span>
                          <div className="text-violet-400 font-medium mt-0.5">
                            ₹{a.total_price || a.totalPrice || 0}
                          </div>
                        </div>

                        <div>
                          <span className="text-purple-400">Status:</span>
                          <div className="mt-0.5">
                            <span
                              className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${a.status === "completed"
                                  ? "bg-emerald-500/20 text-emerald-400"
                                  : a.status === "cancelled"
                                    ? "bg-red-500/20 text-red-400"
                                    : "bg-amber-500/20 text-amber-400"
                                }`}
                            >
                              {a.status || "booked"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Staff Assignment */}
                      {!a.staff_name && (
                        <div className="pt-3 border-t border-purple-500/20">
                          <select
                            onChange={(e) => assignStaff(a.id, e.target.value)}
                            defaultValue=""
                            className="w-full bg-white/10 border border-purple-400/30 focus:border-violet-400 text-white rounded-2xl px-4 py-3 text-sm focus:outline-none"
                          >
                            <option value="">Assign Staff</option>
                            {getAvailableStaff(a).map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {/* Home Service Info */}
                      {isHomeService && (
                        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 text-sm">
                          <div className="text-emerald-400 font-medium flex items-center gap-2">
                            📍 Home Service
                            {a.home_charge && ` (₹${a.home_charge})`}
                          </div>
                          {a.address && (
                            <div className="text-purple-300 mt-2">{a.address}</div>
                          )}
                        </div>
                      )}

                      {/* Reasons */}
                      {a.cancel_reason && (
                        <div className="text-red-400 text-sm bg-red-500/10 border border-red-500/30 rounded-2xl p-3">
                          Cancelled: {a.cancel_reason}
                        </div>
                      )}
                      {a.customer_reschedule_reason && (
                        <div className="text-orange-400 text-sm bg-orange-500/10 border border-orange-500/30 rounded-2xl p-3">
                          Reschedule: {a.customer_reschedule_reason}
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-3 mt-8">
                      {a.status === "booked" ? (
                        <>
                          {/* Smaller buttons */}
                          <button
                            onClick={() => rescheduleBooking(a.id)}
                            className="flex-1 md:flex-none px-4 py-3 bg-white/10 hover:bg-white/20 border border-white/30 text-white font-medium rounded-2xl transition-all text-sm"
                          >
                            Reschedule
                          </button>
                          <button
                            onClick={() => cancelBooking(a.id)}
                            className="flex-1 md:flex-none px-4 py-3 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 hover:text-red-300 font-medium rounded-2xl transition-all text-sm"
                          >
                            Cancel
                          </button>
                          {/* Wider Send Reminder button */}
                          <button
                            onClick={() => sendReminderNow(a.id)}
                            className="flex-[2] py-3 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 hover:text-emerald-300 font-medium rounded-2xl transition-all text-sm"
                          >
                            Send Reminder
                          </button>
                        </>
                      ) : (
                        <div className="w-full text-center py-3 text-purple-400 text-sm italic">
                          No actions available
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}