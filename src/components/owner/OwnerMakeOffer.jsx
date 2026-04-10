import React, { useEffect, useState } from "react";
import axios from "axios";

export default function OwnerMakeOffer({ salonId }) {
  const [state, setState] = useState({
    services: [],
    offers: [],
    bannerType: "url",
    form: {
      salon_id: salonId || "",
      title: "",
      service_ids: [],
      discount_type: "percentage",
      discount_value: "",
      min_amount: "",
      banner_image: "",
      description: "",
      start_date: "",
      end_date: "",
      is_enabled: true,
    },
  });

  // Load services + offers
  useEffect(() => {
    if (!salonId) return;

    setState((prev) => ({
      ...prev,
      form: { ...prev.form, salon_id: salonId },
    }));

    // Load services
    axios
      .get(`${import.meta.env.VITE_API_URL}/api/services/${salonId}`)
      .then((res) => {
        setState((prev) => ({
          ...prev,
          services: res.data.services || [],
        }));
      })
      .catch((err) => console.error("Service load error:", err));

    // Load existing offers
    fetchOffers();
  }, [salonId]);

  const fetchOffers = async () => {
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/owner/offers/${salonId}`
      );
      if (res.data.ok) {
        setState((prev) => ({
          ...prev,
          offers: res.data.offers || [],
        }));
      }
    } catch (err) {
      console.error("Offers fetch error:", err);
    }
  };

  const toggleOffer = async (id) => {
    try {
      await axios.patch(`${import.meta.env.VITE_API_URL}/api/offers/toggle/${id}`);
      fetchOffers();
    } catch (err) {
      alert("Error updating offer status");
    }
  };

  const deleteOffer = async (id) => {
    if (!window.confirm("Delete this offer permanently?")) return;

    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/api/offers/${id}`);
      fetchOffers();
    } catch (err) {
      alert("Error deleting offer");
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setState((prev) => ({
      ...prev,
      form: {
        ...prev.form,
        [name]: type === "checkbox" ? checked : value,
      },
    }));
  };

  const handleServiceSelect = (e) => {
    const selectedId = Number(e.target.value);
    if (!selectedId) return;

    setState((prev) => {
      if (!prev.form.service_ids.includes(selectedId)) {
        return {
          ...prev,
          form: {
            ...prev.form,
            service_ids: [...prev.form.service_ids, selectedId],
          },
        };
      }
      return prev;
    });
  };

  const removeService = (idToRemove) => {
    setState((prev) => ({
      ...prev,
      form: {
        ...prev.form,
        service_ids: prev.form.service_ids.filter((id) => id !== idToRemove),
      },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (state.form.service_ids.length === 0) {
      alert("Please select at least one service");
      return;
    }

    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/offers`,
        state.form
      );

      if (res.data.ok) {
        alert("Offer created successfully!");
        fetchOffers();

        setState((prev) => ({
          ...prev,
          form: {
            salon_id: salonId,
            title: "",
            service_ids: [],
            discount_type: "percentage",
            discount_value: "",
            min_amount: "",
            banner_image: "",
            description: "",
            start_date: "",
            end_date: "",
            is_enabled: true,
          },
        }));
      }
    } catch (err) {
      console.error(err);
      alert("Failed to create offer. Please check all required fields.");
    }
  };

  function formatDate(dateString) {
    if (!dateString) return "—";
    const date = new Date(dateString);
    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <section className="min-h-screen rounded-2xl bg-gradient-to-b from-[#371238] to-[#2a0d2b] text-gray-100 px-4 py-6 md:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-bold text-white mb-6 md:mb-8">
          Create & Manage Offers
        </h2>

        {/* Create Offer Form */}
        <div className="bg-[#FCEBFF]/8 backdrop-blur-sm border border-purple-700/30 rounded-xl p-6 md:p-8 shadow-lg mb-10">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-purple-300 mb-2 font-medium">
                Offer Title *
              </label>
              <input
                type="text"
                name="title"
                placeholder="e.g. Holi Special, Festive Glow Package"
                value={state.form.title}
                onChange={handleChange}
                required
                className="w-full bg-[#371238] border border-purple-600 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#FA891A]"
              />
            </div>

            {/* Services Multi-select */}
            <div>
              <label className="block text-purple-300 mb-2 font-medium">
                Select Services *
              </label>
              <select
                onChange={handleServiceSelect}
                className="w-full bg-[#371238] border border-purple-600 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#FA891A]"
              >
                <option value="">— Choose a service —</option>
                {state.services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} (₹{s.price})
                  </option>
                ))}
              </select>

              {/* Selected services chips */}
              {state.form.service_ids.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {state.form.service_ids.map((id) => {
                    const service = state.services.find(
                      (s) => String(s.id) === String(id)
                    );
                    if (!service) return null;
                    return (
                      <div
                        key={id}
                        className="bg-purple-900/60 text-white px-3 py-1.5 rounded-full flex items-center gap-2 text-sm"
                      >
                        {service.name} (₹{service.price})
                        <button
                          type="button"
                          onClick={() => removeService(id)}
                          className="text-[#E60A0D] hover:text-red-400 font-bold"
                        >
                          ×
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Discount Type & Value */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-purple-300 mb-2 font-medium">
                  Discount Type
                </label>
                <select
                  name="discount_type"
                  value={state.form.discount_type}
                  onChange={handleChange}
                  className="w-full bg-[#371238] border border-purple-600 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#FA891A]"
                >
                  <option value="percentage">Percentage Off</option>
                  <option value="flat">Flat Discount</option>
                  <option value="free_above">Free Above Amount</option>
                </select>
              </div>

              <div>
                <label className="block text-purple-300 mb-2 font-medium">
                  {state.form.discount_type === "free_above"
                    ? "Minimum Amount (₹)"
                    : "Discount Value"}
                </label>
                <input
                  type="number"
                  name={
                    state.form.discount_type === "free_above"
                      ? "min_amount"
                      : "discount_value"
                  }
                  placeholder={
                    state.form.discount_type === "free_above"
                      ? "e.g. 499"
                      : "e.g. 20 or 150"
                  }
                  value={
                    state.form.discount_type === "free_above"
                      ? state.form.min_amount
                      : state.form.discount_value
                  }
                  onChange={handleChange}
                  min="0"
                  className="w-full bg-[#371238] border border-purple-600 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#FA891A]"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-purple-300 mb-2 font-medium">
                Offer Description
              </label>
              <textarea
                name="description"
                placeholder="e.g. Get 25% off on all hair services this festive season..."
                value={state.form.description}
                onChange={handleChange}
                rows={3}
                className="w-full bg-[#371238] border border-purple-600 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#FA891A]"
              />
            </div>

            {/* Dates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-purple-300 mb-2 font-medium">
                  Start Date *
                </label>
                <input
                  type="date"
                  name="start_date"
                  value={state.form.start_date}
                  onChange={handleChange}
                  required
                  className="w-full bg-[#371238] border border-purple-600 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#FA891A]"
                />
              </div>

              <div>
                <label className="block text-purple-300 mb-2 font-medium">
                  End Date *
                </label>
                <input
                  type="date"
                  name="end_date"
                  value={state.form.end_date}
                  onChange={handleChange}
                  required
                  className="w-full bg-[#371238] border border-purple-600 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#FA891A]"
                />
              </div>
            </div>

            {/* Submit */}
            <div className="pt-4">
              <button
                type="submit"
                className="w-full md:w-auto px-8 py-3 bg-[#FA891A] hover:bg-orange-600 text-white font-medium rounded-lg transition-colors shadow-md"
              >
                Create Offer
              </button>
            </div>
          </form>
        </div>

        {/* Existing Offers */}
        <h2 className="text-2xl font-bold text-white mb-6">Your Active Offers</h2>

        {state.offers.length === 0 ? (
          <div className="bg-[#FCEBFF]/8 backdrop-blur-sm border border-purple-700/30 rounded-xl p-8 text-center text-purple-300">
            No offers created yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
            {state.offers.map((offer) => {
              let serviceNames = "";
              let serviceIds = offer.service_ids;

              if (typeof serviceIds === "string") {
                try {
                  serviceIds = JSON.parse(serviceIds);
                } catch {
                  serviceIds = [];
                }
              }

              if (Array.isArray(serviceIds)) {
                serviceNames = serviceIds
                  .map((id) => {
                    const svc = state.services.find(
                      (s) => String(s.id) === String(id)
                    );
                    return svc ? svc.name : null;
                  })
                  .filter(Boolean)
                  .join(", ");
              }

              return (
                <div
                  key={offer.id}
                  className="bg-[#FCEBFF]/8 backdrop-blur-sm border border-purple-700/30 rounded-xl p-5 shadow-lg hover:shadow-xl transition-all"
                >
                  <div className="space-y-3">
                    <h3 className="text-lg font-semibold text-white">
                      {offer.title}
                    </h3>

                    <div className="text-sm text-purple-300">
                      <span className="font-medium text-gray-200">
                        Services:
                      </span>{" "}
                      {serviceNames || "All services"}
                    </div>

                    <div className="text-[#FA891A] font-medium">
                      {offer.discount_type === "percentage" &&
                        `${offer.discount_value}% OFF`}
                      {offer.discount_type === "flat" &&
                        `₹${offer.discount_value} OFF`}
                      {offer.discount_type === "free_above" &&
                        `Free on orders above ₹${offer.min_amount}`}
                    </div>

                    <div className="text-sm text-purple-300">
                      <span className="font-medium text-gray-200">
                        Valid:
                      </span>{" "}
                      {formatDate(offer.start_date)} – {formatDate(offer.end_date)}
                    </div>

                    <div
                      className={`
                        inline-block px-3 py-1 rounded-full text-xs font-medium
                        ${
                          offer.is_enabled
                            ? "bg-[#22C55E]/20 text-[#22C55E]"
                            : "bg-[#E60A0D]/20 text-[#E60A0D]"
                        }
                      `}
                    >
                      {offer.is_enabled ? "Active" : "Disabled"}
                    </div>

                    <div className="flex flex-wrap gap-3 pt-3">
                      <button
                        onClick={() => toggleOffer(offer.id)}
                        className={`
                          flex-1 px-4 py-2 text-sm font-medium rounded-lg transition-colors
                          ${
                            offer.is_enabled
                              ? "bg-[#E60A0D]/80 hover:bg-[#E60A0D] text-white"
                              : "bg-[#22C55E]/80 hover:bg-[#22C55E] text-white"
                          }
                        `}
                      >
                        {offer.is_enabled ? "Disable" : "Enable"}
                      </button>

                      <button
                        onClick={() => deleteOffer(offer.id)}
                        className="flex-1 px-4 py-2 bg-purple-800 hover:bg-purple-700 text-white text-sm rounded-lg transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}