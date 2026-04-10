// Feedback.jsx
import React, { useState, useEffect } from "react";

const API = import.meta.env.VITE_API_URL;

export default function Feedback({ salonId }) {
  // Single state using spread operator
  const [state, setState] = useState({
    list: [],
    services: [],
    staffList: [],
    serviceName: [],
    staffName: "",
    serviceRating: "",
    staffPerformance: "",
    overallSalonRating: "",
    staffBehavior: "",
    note: "",
    submitting: false,
  });

  const {
    list,
    services,
    staffList,
    serviceName,
    staffName,
    overallSalonRating,
    staffBehavior,
    note,
    submitting,
  } = state;

  const storedUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("customer") || "null");
    } catch {
      return null;
    }
  })();

  const customerId = storedUser?.id || null;
  const customerName = storedUser?.full_name || "";
  const customerToken = localStorage.getItem("customerToken") || "";

  // Load feedback and dropdowns
  useEffect(() => {
    if (!salonId) return;

    const loadFeedback = async () => {
      try {
        const res = await fetch(`${API}/api/feedback/${salonId}`);
        const d = await res.json();
        if (d.ok) {
          setState((prev) => ({ ...prev, list: d.feedback || [] }));
        }
      } catch (e) {
        console.error(e);
      }
    };

    const loadDropdowns = async () => {
      try {
        const s1 = await fetch(`${API}/api/services/${salonId}`);
        const d1 = await s1.json();
        if (d1.ok) setState((prev) => ({ ...prev, services: d1.services || [] }));

        const s2 = await fetch(`${API}/api/staff/${salonId}`);
        const d2 = await s2.json();
        if (d2.ok) setState((prev) => ({ ...prev, staffList: d2.staff || [] }));
      } catch (e) {
        console.error(e);
      }
    };

    loadFeedback();
    loadDropdowns();
  }, [salonId]);

  const handleAddService = (value) => {
    if (value && !serviceName.includes(value)) {
      setState((prev) => ({ ...prev, serviceName: [...prev.serviceName, value] }));
    }
  };

  const removeService = (value) => {
    setState((prev) => ({
      ...prev,
      serviceName: prev.serviceName.filter((s) => s !== value),
    }));
  };

  const submitFeedback = async () => {
    if (serviceName.length === 0) {
      alert("Select at least one service");
      return;
    }
    if (!staffName) {
      alert("Please select staff");
      return;
    }
    if (!overallSalonRating) {
      alert("Please give overall salon rating");
      return;
    }

    const o = parseFloat(overallSalonRating);
    if (isNaN(o) || o < 1 || o > 5) {
      alert("Overall rating must be between 1 and 5");
      return;
    }

    if (!customerToken) {
      alert("Login required");
      return;
    }

    setState((prev) => ({ ...prev, submitting: true }));

    const payload = {
      salonId,
      customerId,
      customerName,
      serviceName: serviceName.join(", "),
      staffName,
      overallSalonRating: o,
      staffBehavior,
      note,
    };

    try {
      const res = await fetch(`${API}/api/feedback`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${customerToken}`,
        },
        body: JSON.stringify(payload),
      });

      const d = await res.json();

      if (!res.ok) {
        alert(d.error || "Submit failed");
      } else {
        alert("Feedback submitted successfully!");

        setState((prev) => ({
          ...prev,
          serviceName: [],
          staffName: "",
          overallSalonRating: "",
          staffBehavior: "",
          note: "",
          submitting: false,
        }));

        // Refresh feedback list
        const refreshRes = await fetch(`${API}/api/feedback/${salonId}`);
        const refreshData = await refreshRes.json();
        if (refreshData.ok) {
          setState((prev) => ({ ...prev, list: refreshData.feedback || [] }));
        }
      }
    } catch (err) {
      alert("Failed to submit feedback");
    } finally {
      setState((prev) => ({ ...prev, submitting: false }));
    }
  };

  return (
    <div className="bg-[#371238] rounded-3xl p-6 md:p-8 min-h-screen">
      <h2 className="text-3xl font-bold text-white mb-8 text-center md:text-left">
        Give Feedback
      </h2>

      <div className="max-w-2xl mx-auto bg-[#2e0e2e] rounded-2xl p-6 md:p-8 border border-[#FA891A]/10">
        {/* Select Service */}
        <div className="mb-6">
          <label className="block text-purple-300 text-sm mb-2 font-medium">Select Services</label>
          <select
            onChange={(e) => handleAddService(e.target.value)}
            className="w-full bg-[#371238] border border-purple-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-[#FA891A]"
          >
            <option value="">Choose a service</option>
            {services.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name} (₹{s.price})
              </option>
            ))}
          </select>

          {/* Selected Services */}
          {serviceName.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {serviceName.map((s, i) => (
                <div
                  key={i}
                  className="bg-[#FA891A]/10 text-[#FA891A] px-4 py-1.5 rounded-full flex items-center gap-2 text-sm"
                >
                  {s}
                  <button
                    onClick={() => removeService(s)}
                    className="text-[#FA891A] hover:text-red-400"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Select Staff */}
        <div className="mb-6">
          <label className="block text-purple-300 text-sm mb-2 font-medium">Select Staff</label>
          <select
            value={staffName}
            onChange={(e) => setState((prev) => ({ ...prev, staffName: e.target.value }))}
            className="w-full bg-[#371238] border border-purple-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-[#FA891A]"
          >
            <option value="">Choose staff member</option>
            {staffList.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {/* Overall Salon Rating */}
        <div className="mb-6">
          <label className="block text-purple-300 text-sm mb-2 font-medium">
            Overall Salon Rating (1-5)
          </label>
          <input
            type="number"
            step="0.1"
            min="1"
            max="5"
            placeholder="Rate your overall experience"
            value={overallSalonRating}
            onChange={(e) => setState((prev) => ({ ...prev, overallSalonRating: e.target.value }))}
            className="w-full bg-[#371238] border border-purple-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-[#FA891A]"
          />
        </div>

        {/* Staff Behavior */}
        <div className="mb-6">
          <label className="block text-purple-300 text-sm mb-2 font-medium">Staff Behavior</label>
          <input
            type="text"
            placeholder="How was the staff behavior?"
            value={staffBehavior}
            onChange={(e) => setState((prev) => ({ ...prev, staffBehavior: e.target.value }))}
            className="w-full bg-[#371238] border border-purple-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-[#FA891A]"
          />
        </div>

        {/* Notes */}
        <div className="mb-8">
          <label className="block text-purple-300 text-sm mb-2 font-medium">Additional Notes</label>
          <textarea
            placeholder="Any other comments or suggestions..."
            value={note}
            onChange={(e) => setState((prev) => ({ ...prev, note: e.target.value }))}
            rows="4"
            className="w-full bg-[#371238] border border-purple-700 text-white rounded-2xl px-4 py-3 focus:outline-none focus:border-[#FA891A] resize-y"
          />
        </div>

        {/* Submit Button */}
        <button
          onClick={submitFeedback}
          disabled={submitting}
          className={`w-full py-4 rounded-2xl font-semibold text-lg transition-all ${
            submitting
              ? "bg-gray-500 cursor-not-allowed"
              : "bg-[#FA891A] hover:bg-orange-500 active:scale-95 text-white"
          }`}
        >
          {submitting ? "Submitting Feedback..." : "Submit Feedback"}
        </button>
      </div>
          
    </div>
  );
}