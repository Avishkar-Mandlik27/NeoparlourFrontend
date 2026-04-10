import React, { useEffect, useState } from "react";

const backendBase = import.meta.env.VITE_API_URL;

export default function CustomerAnalytics({ userId, salonId }) {
  const [state, setState] = useState({
    totalBookings: 0,
    dateCounts: [],
    selectedDate: null,
    appointments: [],
  });

  useEffect(() => {
    if (userId && salonId) {
      loadCounts();
    }
  }, [userId, salonId]);

  async function loadCounts() {
    try {
      const res = await fetch(
        `${backendBase}/api/appointments/count/${userId}/${salonId}`
      );
      const data = await res.json();

      if (data.ok) {
        setState((prev) => ({
          ...prev,
          totalBookings: Number(data.totalBookings || 0),
          dateCounts: (data.dates || []).slice(0, 20),
        }));
      }
    } catch (err) {
      console.error("Count load failed", err);
    }
  }

  async function loadAppointments(date) {
    try {
      const res = await fetch(
        `${backendBase}/api/appointments/user/${userId}/${salonId}`
      );
      const data = await res.json();

      if (data.ok) {
        const filtered = data.bookings.filter((b) => {
          const bookingDate = new Date(b.appointment_at).toLocaleDateString();
          const selectedDateOnly = new Date(date).toLocaleDateString();
          return bookingDate === selectedDateOnly && b.status === "completed";
        });

        setState((prev) => ({
          ...prev,
          selectedDate: date,
          appointments: filtered,
        }));
      }
    } catch (err) {
      console.error("Appointments load failed", err);
    }
  }

  const closeAppointments = () => {
    setState((prev) => ({
      ...prev,
      selectedDate: null,
      appointments: [],
    }));
  };

  const { totalBookings, dateCounts, selectedDate, appointments } = state;

  return (
    <div className="min-h-screen rounded-2xl bg-[#371238] p-6">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold text-[#FA891A] mb-8 text-center">
          Booking Analytics
        </h2>

        {/* Total Bookings Card */}
        <div className="bg-[#2a0d2b] border border-purple-700/50 rounded-3xl p-8 mb-8 text-center">
          <p className="text-purple-300 text-lg">Total Bookings</p>
          <span className="text-6xl font-bold text-[#22C55E] mt-2 block">
            {totalBookings}
          </span>
        </div>

        {/* Date Selection Cards */}
        <div className="mb-10">
          <h3 className="text-white text-xl font-medium mb-4 px-2">Select Date</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {dateCounts.length > 0 ? (
              dateCounts.map((d) => (
                <button
                  key={d.date}
                  onClick={() => loadAppointments(d.date)}
                  className={`bg-[#2a0d2b] hover:bg-[#371238] border transition-all rounded-2xl p-5 text-left group
                    ${selectedDate === d.date 
                      ? 'border-[#FA891A] shadow-lg' 
                      : 'border-purple-700/30 hover:border-purple-600'
                    }`}
                >
                  <div className="text-purple-300 text-sm">
                    {new Date(d.date).toLocaleDateString('en-IN', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </div>
                  <div className="text-3xl font-bold text-white mt-1 group-hover:text-[#FA891A] transition-colors">
                    {d.total}
                  </div>
                  <div className="text-xs text-purple-400 mt-1">Bookings</div>
                </button>
              ))
            ) : (
              <p className="text-purple-400 col-span-full text-center py-8">
                No booking data available yet.
              </p>
            )}
          </div>
        </div>

        {/* Selected Date Appointments - Can be Closed */}
        {selectedDate && (
          <div className="bg-[#2a0d2b] border border-purple-700/50 rounded-3xl p-6 relative">
            {/* Close Button */}
            <button
              onClick={closeAppointments}
              className="absolute top-5 right-5 text-3xl text-purple-400 hover:text-white transition-colors"
            >
              ×
            </button>

            <h3 className="text-xl font-semibold text-white mb-6 pr-10">
              Appointments on{" "}
              <span className="text-[#FA891A]">
                {new Date(selectedDate).toLocaleDateString('en-IN', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </span>
            </h3>

            {appointments.length === 0 ? (
              <div className="text-center py-12 text-purple-400">
                No completed bookings found for this date.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {appointments.map((a) => {
                  let serviceText = "Service";
                  try {
                    const parsed =
                      typeof a.services === "string"
                        ? JSON.parse(a.services)
                        : a.services || [];
                    if (Array.isArray(parsed)) {
                      serviceText = parsed.map((s) => s.name).join(", ");
                    }
                  } catch (e) {
                    serviceText = "Multiple Services";
                  }

                  return (
                    <div
                      key={a.id}
                      className="bg-[#371238] rounded-2xl p-5 border border-purple-700/30 hover:border-purple-600 transition-all"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-[#FA891A] font-medium">
                            {new Date(a.appointment_at).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                          <p className="text-white mt-1 font-medium">{serviceText}</p>
                        </div>
                        <div className="text-right text-xs text-green-400 font-medium">
                          COMPLETED
                        </div>
                      </div>

                      <div className="mt-4 text-sm text-purple-300 space-y-1">
                        <p><span className="text-purple-400">Staff:</span> {a.staff_name || "Any Staff"}</p>
                        <p><span className="text-purple-400">Salon:</span> {a.salon_name || a.salon_id}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}