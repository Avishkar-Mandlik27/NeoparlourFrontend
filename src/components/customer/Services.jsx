// Services.jsx
import React, { useEffect, useState } from "react";

export default function Services({ salonId }) {
  // Single state using spread operator
  const [state, setState] = useState({
    services: [],
    loading: true,
    category: "All",
    categories: ["All", "Women", "Men", "Kids", "Other"],
    error: "",
  });

  const { services, loading, category, categories, error } = state;

  useEffect(() => {
    let abort = false;

    async function load() {
      if (!salonId) {
        setState((prev) => ({ ...prev, services: [], loading: false }));
        return;
      }

      setState((prev) => ({ ...prev, loading: true, error: "" }));

      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/services/${encodeURIComponent(salonId)}`);

        if (!res.ok) {
          const txt = await res.text().catch(() => "");
          throw new Error(`Failed to load services (${res.status}) ${txt ? "- " + txt : ""}`);
        }

        const d = await res.json();

        if (abort) return;

        if (d.ok) {
          const active = (d.services || []).filter((s) => s.active !== false);
          const found = Array.from(new Set(active.map((s) => s.category || "Other")));
          const ordered = ["All", ...found.filter((c) => c && c !== "All")];

          setState((prev) => ({
            ...prev,
            services: active,
            categories: ordered,
            category: ordered.includes(prev.category) ? prev.category : "All",
            loading: false,
          }));
        } else {
          setState((prev) => ({ ...prev, services: [], error: "No services available", loading: false }));
        }
      } catch (e) {
        console.error("Failed to load customer services:", e);
        if (!abort) {
          setState((prev) => ({
            ...prev,
            error: "Failed to load services. Is backend running?",
            services: [],
            loading: false,
          }));
        }
      }
    }

    load();
    return () => {
      abort = true;
    };
  }, [salonId]);

  // Filter services based on selected category
  const visible = services.filter((s) =>
    category === "All" ? true : (s.category || "Other") === category
  );

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center bg-[#371238] rounded-3xl">
        <p className="text-purple-300 text-lg">Loading services...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[400px] flex items-center justify-center bg-[#371238] rounded-3xl">
        <p className="text-red-400 text-lg">{error}</p>
      </div>
    );
  }

  return (
    <div className="bg-[#371238] rounded-3xl p-6 md:p-8">
      <h2 className="text-3xl font-bold text-white mb-8 text-center md:text-left">
        Available Services
      </h2>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setState((prev) => ({ ...prev, category: cat }))}
            className={`px-6 py-2.5 font-medium rounded-2xl whitespace-nowrap transition-all ${
              category === cat
                ? "bg-[#FA891A] text-white shadow-lg shadow-[#FA891A]/50"
                : "bg-white/10 text-purple-200 hover:bg-white/20 hover:text-white"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="text-center py-12 text-purple-300">
          <p className="text-lg">No services available for this category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visible.map((s) => (
            <div
              key={s.id}
              className="bg-[#2e0e2e] rounded-2xl overflow-hidden border border-[#FA891A]/10 hover:border-[#FA891A]/30 transition-all group"
            >
              {/* Image / Placeholder */}
              <div className="h-48 bg-black/40 relative">
                {s.image ? (
                  <img
                    src={s.image}
                    alt={s.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-purple-400 text-sm">
                    No image available
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="p-5">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-semibold text-white text-lg leading-tight">{s.name}</h3>
                  <div className="text-right">
                    <span className="text-[#FA891A] font-bold text-xl">₹{s.price}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-purple-300 mb-4">
                  <div>{s.duration} mins</div>
                  <div className="w-1 h-1 bg-purple-400 rounded-full"></div>
                  <div className="capitalize">{s.category || "Other"}</div>
                </div>

                {s.pdfUrl && (
                  <a
                    href={s.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[#FA891A] hover:text-orange-400 text-sm font-medium transition-colors"
                  >
                    📄 View Brochure
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}