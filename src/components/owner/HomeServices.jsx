import React, { useEffect, useState } from "react";

export default function HomeServices({ salonId: propSalonId, token: propToken }) {
  const [state, setState] = useState({
    loading: true,
    saving: false,
    enabled: false,
    charge: 0,
    message: "",
  });

  const salonId = propSalonId || localStorage.getItem("salonId") || "";
  const token = propToken || localStorage.getItem("ownerToken") || "";

  useEffect(() => {
    async function loadSettings() {
      setState((prev) => ({ ...prev, loading: true, message: "" }));

      if (!salonId) {
        setState((prev) => ({
          ...prev,
          message: "No salon ID provided.",
          loading: false,
        }));
        return;
      }

      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/api/owner/home-services/${encodeURIComponent(salonId)}`
        );

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          setState((prev) => ({
            ...prev,
            message: errData.error || "Failed to load home service settings",
            enabled: false,
            charge: 0,
            loading: false,
          }));
          return;
        }

        const data = await res.json();
        const hs = data.homeService || { enabled: false, charge: 0 };

        setState((prev) => ({
          ...prev,
          enabled: !!hs.enabled,
          charge: Number(hs.charge || 0),
          loading: false,
        }));
      } catch (err) {
        console.error("Load home services error:", err);
        setState((prev) => ({
          ...prev,
          message: "Network error while loading",
          loading: false,
        }));
      }
    }

    loadSettings();
  }, [salonId]);

  const saveSettings = async () => {
    if (!token) {
      alert("Owner token not found. Please login as owner.");
      return;
    }
    if (!salonId) {
      alert("Salon ID missing.");
      return;
    }

    setState((prev) => ({ ...prev, saving: true, message: "" }));

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/owner/home-services`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            enabled: !!state.enabled,
            charge: Number(state.charge || 0),
          }),
        }
      );

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setState((prev) => ({
          ...prev,
          message: data.error || "Failed to save",
          saving: false,
        }));
        return;
      }

      setState((prev) => ({
        ...prev,
        message: "Saved successfully",
        saving: false,
        ...(data.homeService && {
          enabled: !!data.homeService.enabled,
          charge: Number(data.homeService.charge || 0),
        }),
      }));

      setTimeout(() => {
        setState((p) => ({ ...p, message: "" }));
      }, 3000);
    } catch (err) {
      console.error("Save home services error:", err);
      setState((prev) => ({
        ...prev,
        message: "Network error while saving",
        saving: false,
      }));
    }
  };

  const revertChanges = async () => {
    setState((prev) => ({ ...prev, loading: true, message: "" }));

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/owner/home-services/${encodeURIComponent(salonId)}`
      );

      if (res.ok) {
        const data = await res.json();
        const hs = data.homeService || { enabled: false, charge: 0 };

        setState((prev) => ({
          ...prev,
          enabled: !!hs.enabled,
          charge: Number(hs.charge || 0),
          message: "Reverted to saved settings",
          loading: false,
        }));
      } else {
        setState((prev) => ({
          ...prev,
          message: "Failed to reload settings",
          loading: false,
        }));
      }
    } catch (err) {
      setState((prev) => ({
        ...prev,
        message: "Network error",
        loading: false,
      }));
    }

    setTimeout(() => {
      setState((p) => ({ ...p, message: "" }));
    }, 2500);
  };

  return (
    <section className="min-h-screen rounded-2xl  bg-gradient-to-b from-[#371238] to-[#2a0d2b] text-gray-100 px-4 py-6 md:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-bold text-white mb-6 md:mb-8">
          Home Services Settings
        </h2>

        {state.loading ? (
          <div className="bg-[#FCEBFF]/10 backdrop-blur-sm border border-purple-700/30 rounded-xl p-8 text-center text-purple-300">
            Loading home service settings...
          </div>
        ) : (
          <div className="bg-[#FCEBFF]/8 backdrop-blur-sm border border-purple-700/30 rounded-xl p-6 md:p-8 shadow-lg">
            <div className="space-y-6">
              {/* Enable toggle */}
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={state.enabled}
                  onChange={() =>
                    setState((prev) => ({ ...prev, enabled: !prev.enabled }))
                  }
                  className="w-5 h-5 accent-[#FA891A] rounded"
                />
                <span className="text-lg font-medium text-white">
                  Enable home visit bookings
                </span>
              </label>

              {/* Charge input - shown only when enabled */}
              {state.enabled && (
                <div className="pl-8 space-y-3">
                  <label className="block text-purple-300 font-medium">
                    Flat visit charge (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={state.charge}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        charge: e.target.value === "" ? "" : Number(e.target.value),
                      }))
                    }
                    placeholder="0"
                    className="w-full max-w-xs bg-[#371238] border border-purple-600 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#FA891A]"
                  />
                  <p className="text-sm text-purple-400">
                    This is a flat fee shown to customers during booking.
                    <br />
                    Payment will be collected at the salon.
                  </p>
                </div>
              )}

              {/* Action buttons + message */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-purple-800/40">
                <button
                  onClick={saveSettings}
                  disabled={state.saving}
                  className={`
                    px-6 py-2.5 rounded-lg font-medium transition-colors shadow-md min-w-[140px]
                    ${
                      state.saving
                        ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                        : "bg-[#FA891A] hover:bg-orange-600 text-white"
                    }
                  `}
                >
                  {state.saving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  onClick={revertChanges}
                  disabled={state.loading || state.saving}
                  className={`
                    px-6 py-2.5 rounded-lg font-medium transition-colors shadow-md min-w-[140px]
                    ${
                      state.loading || state.saving
                        ? "bg-gray-700 text-gray-500 cursor-not-allowed"
                        : "bg-purple-800 hover:bg-purple-700 text-white"
                    }
                  `}
                >
                  Revert
                </button>
              </div>

              {state.message && (
                <div
                  className={`
                    mt-4 px-4 py-3 rounded-lg text-center
                    ${
                      state.message.includes("success")
                        ? "bg-[#22C55E]/20 text-[#22C55E] border border-[#22C55E]/30"
                        : "bg-[#E60A0D]/20 text-[#E60A0D] border border-[#E60A0D]/30"
                    }
                  `}
                >
                  {state.message}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}