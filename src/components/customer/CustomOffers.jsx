// CustomerOffers.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";

export default function CustomerOffers() {
    // Single state using spread operator
    const [state, setState] = useState({
        offers: [],
        loading: true,
    });

    const { offers, loading } = state;

    useEffect(() => {
        const salonId = localStorage.getItem("salonId");

        if (salonId) {
            axios
                .get(`${import.meta.env.VITE_API_URL}/api/offers/${salonId}`)
                .then((res) => {
                    if (res.data.ok) {
                        setState((prev) => ({ ...prev, offers: res.data.offers || [] }));
                    }
                })
                .catch((err) => console.error(err))
                .finally(() => setState((prev) => ({ ...prev, loading: false })));
        } else {
            setState((prev) => ({ ...prev, loading: false }));
        }
    }, []);

    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    }

    const today = new Date(
        new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
    )
        .toISOString()
        .split("T")[0];

    const visibleOffers = offers.filter((o) => {
        if (!o.is_enabled) return false;
        const end = o.end_date.split("T")[0];
        return today <= end;
    });

    return (
        <div className="min-h-screen  rounded-2xl bg-[#371238] text-white font-poppins p-4 md:p-8">
            <div className="max-w-7xl mx-auto">
                <h2 className="text-4xl font-bold text-center md:text-left mb-10 text-white">
                    Available Offers
                </h2>

                {loading && (
                    <div className="text-center py-20">
                        <p className="text-purple-300 text-xl">Loading offers...</p>
                    </div>
                )}

                {!loading && visibleOffers.length === 0 && (
                    <div className="text-center py-20 bg-[#2e0e2e] rounded-3xl">
                        <p className="text-purple-300 text-xl">No active offers at the moment</p>
                    </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {visibleOffers.map((offer) => {
                        const start = new Date(offer.start_date);
                        const todayDate = new Date(
                            new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
                        );
                        todayDate.setHours(0, 0, 0, 0);
                        start.setHours(0, 0, 0, 0);

                        const isUpcoming = start > todayDate;

                        return (
                            <div
                                key={offer.id}
                                className="bg-[#2e0e2e] rounded-3xl overflow-hidden border border-[#FA891A]/20 hover:border-[#FA891A]/50 transition-all group relative flex flex-col"
                            >
                                {/* Upcoming Badge */}
                                {isUpcoming && (
                                    <div className="absolute top-4 right-4 bg-[#22C55E] text-white text-xs font-bold px-4 py-1 rounded-full shadow-lg z-10">
                                        Upcoming
                                    </div>
                                )}

                                <div className="p-6 flex-grow">
                                    {/* Title */}
                                    <h3 className="text-2xl font-bold text-white mb-3 leading-tight">
                                        {offer.title && offer.title.trim() !== ""
                                            ? offer.title
                                            : offer.service_name}
                                    </h3>

                                    {/* Service Names */}
                                    <div className="text-[#FA891A] text-sm mb-4 font-medium">
                                        On{" "}
                                        {Array.isArray(offer.service_names)
                                            ? offer.service_names.join(", ")
                                            : offer.service_name || ""}
                                    </div>

                                    {/* Description */}
                                    {offer.description && (
                                        <p className="text-purple-300 text-sm leading-relaxed mb-6 line-clamp-3">
                                            {offer.description}
                                        </p>
                                    )}

                                    {/* Discount */}
                                    <div className="bg-[#371238] rounded-2xl p-4 mb-6 text-center">
                                        <div className="text-4xl font-bold text-[#FA891A]">
                                            {offer.discount_type === "percentage" &&
                                                `${offer.discount_value}% OFF`}
                                            {offer.discount_type === "flat" &&
                                                `₹${offer.discount_value} OFF`}
                                            {offer.discount_type === "free_above" &&
                                                `Free Above ₹${offer.min_amount}`}
                                        </div>
                                    </div>

                                    {/* Validity */}
                                    <div className="text-xs text-purple-400 flex justify-between items-center">
                                        <span>Valid from</span>
                                        <span className="font-medium text-white">
                                            {formatDate(offer.start_date)} — {formatDate(offer.end_date)}
                                        </span>
                                    </div>
                                </div>

                                {/* Bottom Accent Bar */}
                                <div className="h-1.5 bg-gradient-to-r from-[#FA891A] to-orange-500 mt-auto" />
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}