import React, { useEffect, useState } from "react";

export default function Appointments({ salonId, customer }) {
  const [state, setState] = useState({
    services: [],
    staffList: [],
    appointments: [],
    loading: true,
    offers: [],
    selectedCategory: "All",
    selectedServices: [],
    selectedStaff: "",
    datetime: "",
    homeEnabled: false,
    homeCharge: 0,
    useHomeService: false,
    address: "",
    coords: { lat: null, lng: null },
  });

  const {
    services,
    staffList,
    appointments,
    loading,
    offers,
    selectedCategory,
    selectedServices,
    selectedStaff,
    datetime,
    homeEnabled,
    homeCharge,
    useHomeService,
    address,
    coords,
  } = state;

  const set = (patch) => setState((prev) => ({ ...prev, ...patch }));

  useEffect(() => {
    async function loadAll() {
      if (!salonId) {
        set({ services: [], staffList: [], appointments: [], loading: false });
        return;
      }
      set({ loading: true });
      try {
        const [sr, st, hs, ap, of] = await Promise.all([
          fetch(`${import.meta.env.VITE_API_URL}/api/services/${encodeURIComponent(salonId)}`).then((r) => (r.ok ? r.json() : { services: [] })),
          fetch(`${import.meta.env.VITE_API_URL}/api/staff/${encodeURIComponent(salonId)}`).then((r) => (r.ok ? r.json() : { staff: [] })),
          fetch(`${import.meta.env.VITE_API_URL}/api/owner/home-services/${encodeURIComponent(salonId)}`).then((r) => (r.ok ? r.json() : { homeService: { enabled: false, charge: 0 } })),
          customer?.id
            ? fetch(`${import.meta.env.VITE_API_URL}/api/appointments/user/${encodeURIComponent(customer.id)}/${encodeURIComponent(salonId)}`).then((r) => (r.ok ? r.json() : { bookings: [] }))
            : Promise.resolve({ bookings: [] }),
          fetch(`${import.meta.env.VITE_API_URL}/api/offers/${encodeURIComponent(salonId)}`).then((r) => (r.ok ? r.json() : { offers: [] })),
        ]);

        const svc = (sr.services || []).map((s) => ({ ...s, category: (s.category || "").trim() || null }));
        const active = svc.filter((s) => s.active !== false);
        const staffNormalized = (st.staff || []).map((s) => ({ ...s, busy: !!s.busy }));
        const hsObj = hs.homeService || { enabled: false, charge: 0 };

        set({
          services: active,
          staffList: staffNormalized,
          homeEnabled: !!hsObj.enabled,
          homeCharge: Number(hsObj.charge || 0),
          appointments: ap.bookings || [],
          offers: of.offers || [],
          loading: false,
        });
      } catch (e) {
        console.error("load error", e);
        set({ services: [], staffList: [], appointments: [], loading: false });
      }
    }
    loadAll();
  }, [salonId, customer?.id]);

  function toggleService(id) {
    set({
      selectedServices: selectedServices.includes(id)
        ? selectedServices.filter((x) => x !== id)
        : [...selectedServices, id],
    });
  }

  const computedTotal = (() => {
    const matched = services.filter((s) => selectedServices.map(String).includes(String(s.id)));
    let sum = 0;
    matched.forEach((service) => {
      let price = Number(service.price || 0);
      const applicableOffers = offers.filter((o) => {
        let ids = [];
        if (typeof o.service_ids === "string") {
          try { ids = JSON.parse(o.service_ids); } catch { ids = []; }
        } else if (Array.isArray(o.service_ids)) {
          ids = o.service_ids;
        }
        if (!ids.map((id) => String(id)).includes(String(service.id))) return false;
        if (!datetime) return false;
        const start = new Date(o.start_date);
        const end = new Date(o.end_date);
        const selectedDate = new Date(datetime);
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        selectedDate.setHours(0, 0, 0, 0);
        return selectedDate >= start && selectedDate <= end;
      });
      applicableOffers.forEach((offer) => {
        if (offer.discount_type === "percentage") price = price - (price * offer.discount_value) / 100;
        if (offer.discount_type === "flat") price = price - offer.discount_value;
      });
      sum += price;
    });
    return sum + (useHomeService ? homeCharge : 0);
  })();

  async function loadAppointments() {
    if (!customer?.id) return set({ appointments: [] });
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/appointments/user/${encodeURIComponent(customer.id)}/${encodeURIComponent(salonId)}`);
      if (!res.ok) return;
      const d = await res.json();
      set({ appointments: d.bookings || [] });
    } catch (e) {
      console.error(e);
    }
  }

  function staffOptionLabel(s) {
    return s.name + (s.busy ? " (Busy)" : "");
  }

  async function book() {
    if (!customer?.id) return alert("Please login before booking.");
    if (selectedServices.length === 0) return alert("Select at least one service.");
    if (!datetime) return alert("Select date & time.");
    if (useHomeService && !homeEnabled) return alert("Home service not available.");
    if (useHomeService && !address.trim()) return alert("Enter address for home visit.");
    const st = staffList.find((x) => x.id === selectedStaff);
    if (st && st.busy) return alert("Selected staff is currently marked busy. Choose another staff or ask owner to mark free.");
    const payload = {
      user_id: customer.id,
      salon_id: salonId,
      services: [...selectedServices],
      staff: selectedStaff,
      appointment_at: new Date(datetime).toISOString(),
      homeService: !!useHomeService,
      address: useHomeService ? address.trim() : "",
      latitude: coords.lat,
      longitude: coords.lng,
    };
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/appointments/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const d = await res.json();
      if (!res.ok) return alert(d.error || "Booking failed");
      alert("Appointment booked!");
      set({ selectedServices: [], selectedStaff: "", datetime: "", useHomeService: false, address: "", coords: { lat: null, lng: null } });
      loadAppointments();
    } catch (e) {
      console.error(e);
      alert("Network error");
    }
  }

  async function cancelByCustomer(id) {
    const reason = prompt("Reason for cancellation (optional):") || "";
    if (!confirm("Cancel this appointment?")) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/appointments/cancel/customer/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
      });
      const d = await res.json();
      if (!res.ok) return alert(d.error || "Cancel failed");
      alert("Cancelled");
      loadAppointments();
    } catch (e) {
      console.error(e);
      alert("Cancel failed");
    }
  }

  async function rescheduleByCustomer(id) {
    const input = prompt("Enter new date & time\nExample: 2026-03-11 08:00 PM");
    if (!input) return;
    const cleaned = input.trim().replace(/\s+/g, " ");
    if (!/\d{4}-\d{2}-\d{2}.*\d{1,2}:\d{2}/.test(cleaned)) {
      alert("Please enter BOTH date and time.\nExample: 2026-03-11 08:00 PM");
      return;
    }
    let parsed = new Date(cleaned);
    if (isNaN(parsed.getTime())) {
      const match = cleaned.match(/(\d{4}-\d{2}-\d{2}).*(\d{1,2}):(\d{2}).*(AM|PM)/i);
      if (match) {
        let [_, date, hour, minute, ampm] = match;
        hour = Number(hour);
        if (ampm.toUpperCase() === "PM" && hour !== 12) hour += 12;
        if (ampm.toUpperCase() === "AM" && hour === 12) hour = 0;
        parsed = new Date(`${date}T${String(hour).padStart(2, "0")}:${minute}:00`);
      }
    }
    if (isNaN(parsed.getTime())) { alert("Invalid date or time"); return; }
    try {
      const reason = prompt("Enter reason for reschedule (optional)") || "";
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/appointments/reschedule/customer/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appointment_at: parsed.toISOString(), reason }),
      });
      const d = await res.json();
      if (!res.ok) return alert(d.error || "Reschedule failed");
      alert("Appointment rescheduled successfully");
      loadAppointments();
    } catch (e) {
      console.error(e);
      alert("Reschedule failed");
    }
  }

  function fetchGPS() {
    if (!navigator.geolocation) return alert("Geolocation not supported.");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        set({ coords: { lat: pos.coords.latitude, lng: pos.coords.longitude } });
        alert("Location captured");
      },
      (err) => { console.error("GPS error", err); alert("Could not fetch GPS"); }
    );
  }

  if (loading) {
    return (
      <section className="min-h-screen flex items-center justify-center" style={{ background: "#FCEBFF" }}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-t-transparent animate-spin" style={{ borderColor: "#371238", borderTopColor: "transparent" }}></div>
          <p className="text-lg font-semibold" style={{ color: "#371238" }}>Loading...</p>
        </div>
      </section>
    );
  }

  const foundCats = Array.from(new Set(services.map((s) => (s.category ? s.category : "Other"))));
  const order = ["Women", "Men", "Kids"];
  const ordered = [
    "All",
    ...order.filter((o) => foundCats.includes(o)),
    ...foundCats.filter((c) => !order.includes(c) && c !== null && c !== "Other"),
  ];
  if (foundCats.includes("Other")) ordered.push("Other");

  const visibleServices = services.filter((s) =>
    selectedCategory === "All" ? true : (s.category ? s.category : "Other") === selectedCategory
  );

  const statusColor = (status) => {
    if (status === "booked") return "bg-blue-100 text-blue-700";
    if (status === "completed") return "bg-green-100 text-green-700";
    if (status === "cancelled") return "bg-red-100 text-red-700";
    return "bg-gray-100 text-gray-600";
  };

  return (
    <section className="min-h-screen py-6 px-3 rounded-2xl sm:px-6 lg:px-10" style={{ background: "#FCEBFF" }}>
      <div className="max-w-4xl  mx-auto">

        {/* Header */}
        <div className="mb-8 text-center">
          <h2
            className="text-3xl sm:text-4xl font-extrabold tracking-tight"
            style={{ color: "#371238" }}
          >
            ✂ Book Appointment
          </h2>
          <p className="mt-1 text-sm sm:text-base" style={{ color: "#6b326c" }}>
            Choose your services, staff & time slot
          </p>
        </div>

        {/* Booking Card */}
        <div
          className="rounded-2xl shadow-xl overflow-hidden mb-10"
          style={{ background: "#fff", border: "2px solid #371238" }}
        >
          {/* Card Header Bar */}
          <div className="px-5 py-4" style={{ background: "#371238" }}>
            <h3 className="text-white font-bold text-lg tracking-wide">New Booking</h3>
          </div>

          <div className="p-5 sm:p-7 space-y-7">

            {/* Category Tabs */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "#371238" }}>
                Category
              </label>
              <div className="flex flex-wrap gap-2">
                {ordered.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => set({ selectedCategory: cat })}
                    className="px-4 py-1.5 rounded-full text-sm font-semibold transition-all duration-200 focus:outline-none"
                    style={
                      selectedCategory === cat
                        ? { background: "#FA891A", color: "#fff", boxShadow: "0 2px 8px #FA891A55" }
                        : { background: "#FCEBFF", color: "#371238", border: "1.5px solid #371238" }
                    }
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Services */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "#371238" }}>
                Choose Services
              </label>
              {visibleServices.length === 0 ? (
                <p className="text-sm text-gray-400 italic">No services available.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {visibleServices.map((s) => {
                    const isSelected = selectedServices.includes(s.id);
                    return (
                      <label
                        key={s.id}
                        className="flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-all duration-150"
                        style={{
                          background: isSelected ? "#FCEBFF" : "#f9f9f9",
                          border: isSelected ? "2px solid #FA891A" : "1.5px solid #e5d4e8",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleService(s.id)}
                          className="mt-0.5 accent-orange-500 w-4 h-4 shrink-0"
                        />
                        <span className="text-sm leading-snug" style={{ color: "#371238" }}>
                          <span className="font-semibold">{s.name}</span>
                          <span className="mx-1 text-gray-400">—</span>
                          <span className="font-bold" style={{ color: "#FA891A" }}>₹{s.price}</span>
                          <span className="text-xs text-gray-400 ml-1">({s.duration} min)</span>

                          {offers.map((o) => {
                            let ids = [];
                            if (typeof o.service_ids === "string") {
                              try { ids = JSON.parse(o.service_ids); } catch { ids = []; }
                            } else if (Array.isArray(o.service_ids)) {
                              ids = o.service_ids;
                            }
                            if (!ids.map((id) => String(id)).includes(String(s.id))) return null;

                            const start = new Date(o.start_date);
                            const end = new Date(o.end_date);
                            const today = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
                            today.setHours(0, 0, 0, 0);
                            start.setHours(0, 0, 0, 0);
                            end.setHours(23, 59, 59, 999);

                            let showMessage = "";
                            if (!datetime) {
                              if (today < start) showMessage = `(Starts ${start.toLocaleDateString("en-IN")})`;
                            } else {
                              const selectedDate = new Date(datetime);
                              if (selectedDate < start) showMessage = `(Starts ${start.toLocaleDateString("en-IN")})`;
                              if (selectedDate > end) return null;
                            }

                            if (o.discount_type === "percentage") return (
                              <span key={o.id} className="block mt-1 text-xs font-semibold" style={{ color: "#22C55E" }}>
                                🏷 {o.discount_value}% OFF {showMessage}
                              </span>
                            );
                            if (o.discount_type === "flat") return (
                              <span key={o.id} className="block mt-1 text-xs font-semibold" style={{ color: "#22C55E" }}>
                                🏷 ₹{o.discount_value} OFF {showMessage}
                              </span>
                            );
                            if (o.discount_type === "free_above") return (
                              <span key={o.id} className="block mt-1 text-xs font-semibold text-orange-400">
                                🎁 Free above ₹{o.min_amount} {showMessage}
                              </span>
                            );
                            return null;
                          })}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Staff */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#371238" }}>
                Choose Staff
              </label>
              <select
                value={selectedStaff}
                onChange={(e) => set({ selectedStaff: e.target.value })}
                className="w-full sm:w-80 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none transition"
                style={{
                  background: "#FCEBFF",
                  border: "1.5px solid #371238",
                  color: "#371238",
                }}
              >
                <option value="">-- Select Staff --</option>
                {staffList.map((st) => (
                  <option key={st.id} value={st.id} disabled={!!st.busy}>
                    {staffOptionLabel(st)}
                  </option>
                ))}
              </select>
            </div>

            {/* Date & Time */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#371238" }}>
                Date & Time
              </label>
              <input
                type="datetime-local"
                value={datetime}
                min={new Date().toISOString().slice(0, 16)}
                onChange={(e) => set({ datetime: e.target.value })}
                className="w-full sm:w-80 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none"
                style={{
                  background: "#FCEBFF",
                  border: "1.5px solid #371238",
                  color: "#371238",
                }}
              />
            </div>

            {/* Home Service */}
            {homeEnabled && (
              <div
                className="rounded-xl p-4"
                style={{ background: "#FCEBFF", border: "1.5px dashed #FA891A" }}
              >
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useHomeService}
                    onChange={() => set({ useHomeService: !useHomeService })}
                    className="w-4 h-4 accent-orange-500"
                  />
                  <span className="font-semibold text-sm" style={{ color: "#371238" }}>
                    🏠 Book a home visit{" "}
                    <span style={{ color: "#FA891A" }}>(+₹{homeCharge})</span>
                  </span>
                </label>
                {useHomeService && (
                  <div className="mt-4 space-y-3">
                    <input
                      placeholder="Enter address for home visit"
                      value={address}
                      onChange={(e) => set({ address: e.target.value })}
                      className="w-full rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                      style={{ border: "1.5px solid #371238", background: "#fff", color: "#371238" }}
                    />
                    <button
                      type="button"
                      onClick={fetchGPS}
                      className="px-4 py-2 rounded-xl text-sm font-semibold transition-all"
                      style={{ background: "#371238", color: "#fff" }}
                    >
                      📍 Capture GPS
                    </button>
                    {coords.lat && coords.lng && (
                      <p className="text-xs text-gray-500">
                        📌 Captured: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Total + Book */}
            <div
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl px-5 py-4"
              style={{ background: "#371238" }}
            >
              <div>
                <p className="text-xs uppercase tracking-widest text-purple-200 font-semibold">Total Amount</p>
                <p className="text-3xl font-extrabold text-white mt-0.5">₹{computedTotal}</p>
              </div>
              <button
                onClick={book}
                className="w-full sm:w-auto px-8 py-3 rounded-xl font-bold text-white text-base transition-all duration-200 hover:brightness-110 active:scale-95"
                style={{ background: "#FA891A", boxShadow: "0 4px 14px #FA891A66" }}
              >
                Book Now →
              </button>
            </div>
          </div>
        </div>

        {/* Appointments List */}
        <div>
          <h3 className="text-2xl font-extrabold mb-5" style={{ color: "#371238" }}>
            Your Appointments
          </h3>

          {appointments.length === 0 ? (
            <div
              className="text-center rounded-2xl py-12"
              style={{ background: "#fff", border: "2px dashed #e5d4e8" }}
            >
              <p className="text-4xl mb-3">📅</p>
              <p className="text-gray-400 font-medium">No appointments yet</p>
            </div>
          ) : (
            <ul className="space-y-4">
              {appointments.map((a) => (
                <li
                  key={a.id}
                  className="rounded-2xl overflow-hidden shadow-md"
                  style={{ background: "#fff", border: "1.5px solid #e5d4e8" }}
                >
                  {/* Card Top Bar */}
                  <div className="px-5 py-3 flex items-center justify-between" style={{ background: "#371238" }}>
                    <span className="text-white font-bold text-sm tracking-wide">
                      #{a.id}
                    </span>
                    <span
                      className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${statusColor(a.status)}`}
                    >
                      {a.status}
                    </span>
                  </div>

                  <div className="p-5 space-y-2">
                    {/* Services */}
                    <div className="flex flex-wrap gap-2">
                      {(a.services || []).map((s, i) => (
                        <span
                          key={i}
                          className="text-xs px-3 py-1 rounded-full font-semibold"
                          style={{ background: "#FCEBFF", color: "#371238" }}
                        >
                          {s.name || s}
                        </span>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6 text-sm mt-2">
                      {/* When */}
                      <div>
                        <span className="font-bold" style={{ color: "#371238" }}>🕐 When: </span>
                        <span className="text-gray-600">
                          {(() => {
                            const start = new Date(a.appointment_at);
                            const duration = Number(a.service_duration || 0);
                            const end = new Date(start.getTime() + duration * 60000);
                            return `${start.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", hour12: true })} – ${end.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", hour12: true })}`;
                          })()}
                        </span>
                      </div>

                      {/* Staff */}
                      <div>
                        <span className="font-bold" style={{ color: "#371238" }}>💇 Staff: </span>
                        <span className="text-gray-600">{a.staff_name || a.staff?.name || a.staff || "—"}</span>
                      </div>

                      {/* Total */}
                      <div>
                        <span className="font-bold" style={{ color: "#371238" }}>💰 Total: </span>
                        <span className="font-bold" style={{ color: "#FA891A" }}>₹{a.total_price || a.totalPrice || 0}</span>
                      </div>

                      {/* Home Visit */}
                      {(a.home_service === true || a.home_service === "t" || a.home_service === "true") && (
                        <div className="col-span-full">
                          <span className="font-bold" style={{ color: "#371238" }}>🏠 Home Visit: </span>
                          <span className="text-gray-600">Yes — {a.address || "N/A"}</span>
                          {a.latitude && a.longitude && (
                            <a
                              href={`https://www.google.com/maps?q=${a.latitude},${a.longitude}`}
                              target="_blank"
                              rel="noreferrer"
                              className="ml-2 text-xs font-semibold underline"
                              style={{ color: "#FA891A" }}
                            >
                              📍 View Map
                            </a>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Notices */}
                    {a.cancel_reason && (
                      <div
                        className="mt-2 text-xs font-medium px-3 py-2 rounded-lg"
                        style={{ background: "#FEE2E2", color: "#E60A0D" }}
                      >
                        ❌ Cancelled: {a.cancel_reason}
                      </div>
                    )}
                    {a.owner_reschedule_reason && (
                      <div
                        className="mt-2 text-xs font-medium px-3 py-2 rounded-lg"
                        style={{ background: "#FFF7ED", color: "#FA891A" }}
                      >
                        🔄 Reschedule Reason: {a.owner_reschedule_reason}
                      </div>
                    )}

                    {/* Actions */}
                    {a.status === "booked" && (
                      <div className="flex flex-wrap gap-3 mt-4 pt-3" style={{ borderTop: "1px solid #e5d4e8" }}>
                        <button
                          onClick={() => cancelByCustomer(a.id)}
                          className="px-4 py-2 rounded-xl text-xs font-bold transition-all hover:brightness-110 active:scale-95"
                          style={{ background: "#E60A0D", color: "#fff" }}
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => rescheduleByCustomer(a.id)}
                          className="px-4 py-2 rounded-xl text-xs font-bold transition-all hover:brightness-110 active:scale-95"
                          style={{ background: "#FA891A", color: "#fff" }}
                        >
                          Reschedule
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}