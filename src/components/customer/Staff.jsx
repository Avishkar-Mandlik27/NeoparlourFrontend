// Staff.jsx
import React, { useEffect, useState } from "react";

export default function Staff({ salonId }) {
  // Single state using spread operator
  const [state, setState] = useState({
    staff: [],
    loading: true,
  });

  const { staff, loading } = state;

  useEffect(() => {
    async function load() {
      if (!salonId) {
        setState((prev) => ({ ...prev, loading: false }));
        return;
      }

      setState((prev) => ({ ...prev, loading: true }));

      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/staff/${salonId}`);
        const d = await res.json();

        if (d.ok) {
          setState((prev) => ({ ...prev, staff: d.staff || [], loading: false }));
        } else {
          setState((prev) => ({ ...prev, staff: [], loading: false }));
        }
      } catch (e) {
        console.error("Failed to load staff:", e);
        setState((prev) => ({ ...prev, staff: [], loading: false }));
      }
    }

    load();
  }, [salonId]);

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center bg-[#371238] rounded-3xl">
        <p className="text-purple-300 text-lg">Loading staff...</p>
      </div>
    );
  }

  return (
    <div className="bg-[#371238] rounded-3xl p-6 md:p-8">
      <h2 className="text-3xl font-bold text-white mb-8 text-center md:text-left">
        Our Staff
      </h2>

      {staff.length === 0 ? (
        <div className="text-center py-12 text-purple-300">
          <p className="text-lg">No staff available for this salon.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {staff.map((s) => (
            <div
              key={s.id}
              className="bg-[#2e0e2e] rounded-2xl overflow-hidden border border-[#FA891A]/10 hover:border-[#FA891A]/30 transition-all group"
            >
              {/* Staff Image */}
              <div className="h-56 bg-black/40 relative">
                {s.image ? (
                  <img
                    src={s.image}
                    alt={s.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-purple-400 text-6xl">
                    👤
                  </div>
                )}
              </div>

              {/* Staff Info */}
              <div className="p-5">
                <h3 className="font-semibold text-white text-xl mb-1">{s.name}</h3>
                <p className="text-purple-300 text-sm mb-4">{s.specialty || "Staff Member"}</p>

                <div className="flex items-center justify-between">
                  {s.busy ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#E60A0D]/20 text-[#E60A0D] text-xs font-medium rounded-full">
                      ● Currently Busy
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#22C55E]/20 text-[#22C55E] text-xs font-medium rounded-full">
                      ● Available
                    </span>
                  )}

                  {/* Optional Rating */}
                  {s.rating && (
                    <div className="text-amber-400 text-sm font-medium flex items-center gap-1">
                      ⭐ {s.rating}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}