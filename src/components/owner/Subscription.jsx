import React, { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL;

export default function Subscription({ salonId, token }) {
  const [state, setState] = useState({
    subscription: null,
    autoPayId: null,
    isLifetimeMember: false,
    loading: true,
    selectedPlan: "1month", // default plan
    razorpayLoaded: false,   // ← added to track SDK status
  });

  // Dynamically load Razorpay SDK once when component mounts
  useEffect(() => {
    const loadRazorpay = () => {
      // Already loaded? skip
      if (typeof window.Razorpay !== "undefined") {
        setState((prev) => ({ ...prev, razorpayLoaded: true }));
        return;
      }

      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = () => {
        setState((prev) => ({ ...prev, razorpayLoaded: true }));
      };
      script.onerror = () => {
        console.error("Failed to load Razorpay SDK");
        setState((prev) => ({ ...prev, razorpayLoaded: false }));
      };
      document.body.appendChild(script);
    };

    loadRazorpay();

    // Optional: cleanup (not strictly necessary for this script)
    return () => {
      // You can remove the script if you want, but usually not needed in SPA
    };
  }, []); // empty dependency → runs once on mount

  // Load current subscription status
  const loadSubscription = async () => {
    if (!salonId || !token) return;

    setState((prev) => ({ ...prev, loading: true }));

    try {
      const res = await fetch(`${API}/api/payments/status/${salonId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();

      if (data.ok) {
        setState((prev) => ({
          ...prev,
          subscription: data.subscription,
          isLifetimeMember: !!data.membership,
          autoPayId: data.subscription?.razorpay_subscription_id || null,
          loading: false,
        }));
      } else {
        setState((prev) => ({ ...prev, loading: false }));
      }
    } catch (err) {
      console.error("Subscription status error:", err);
      setState((prev) => ({ ...prev, loading: false }));
    }
  };

  useEffect(() => {
    loadSubscription();
  }, [salonId, token]);

  // One-time payment
  const handleOneTimePayment = async () => {
    if (!token) return alert("Authentication required.");

    if (!state.razorpayLoaded) {
      alert("Razorpay is still loading. Please wait a moment and try again.");
      return;
    }

    try {
      const res = await fetch(`${API}/api/payments/create-order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ salonId, plan: state.selectedPlan }),
      });

      const data = await res.json();
      if (!data.ok) return alert(data.error || "Failed to create order");

      const options = {
        key: data.key,
        amount: data.order.amount,
        currency: data.order.currency,
        name: "Salon SaaS Subscription",
        description: `${state.selectedPlan} Plan`,
        order_id: data.order.id,
        handler: async function (response) {
          const verifyRes = await fetch(`${API}/api/payments/verify`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              salonId,
              plan: state.selectedPlan,
            }),
          });

          const verifyData = await verifyRes.json();
          if (verifyData.ok) {
            alert("Payment successful! Subscription activated.");
            loadSubscription();
          } else {
            alert("Payment verification failed.");
          }
        },
        theme: { color: "#FA891A" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error(err);
      alert("Payment initialization failed.");
    }
  };

  // Enable AutoPay (recurring)
  const handleEnableAutoPay = async () => {
    if (!token) return alert("Authentication required.");

    if (!state.razorpayLoaded) {
      alert("Razorpay is still loading. Please wait a moment and try again.");
      return;
    }

    try {
      const res = await fetch(`${API}/api/payments/autopay/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ salonId, plan: state.selectedPlan }),
      });

      const data = await res.json();
      if (!data.ok) return alert(data.error || "AutoPay creation failed");

      const options = {
        key: data.key,
        subscription_id: data.subscriptionId,
        name: "Salon SaaS AutoPay",
        description: `${state.selectedPlan} Auto Subscription`,
        handler: function () {
          alert("AutoPay enabled successfully!");
          setState((prev) => ({ ...prev, autoPayId: data.subscriptionId }));
          loadSubscription();
        },
        theme: { color: "#22C55E" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error(err);
      alert("Failed to enable AutoPay.");
    }
  };

  // Cancel AutoPay
  const handleCancelAutoPay = async () => {
    if (!state.autoPayId) return;

    if (!confirm("Are you sure you want to cancel AutoPay?")) return;

    try {
      const res = await fetch(`${API}/api/payments/autopay/cancel`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ subscriptionId: state.autoPayId }),
      });

      const data = await res.json();

      if (data.ok) {
        alert("AutoPay cancelled successfully.");
        setState((prev) => ({ ...prev, autoPayId: null }));
        loadSubscription();
      } else {
        alert(data.error || "Failed to cancel AutoPay");
      }
    } catch (err) {
      console.error(err);
      alert("Network error while cancelling AutoPay.");
    }
  };

  if (state.loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#371238] to-[#2a0d2b] flex items-center justify-center">
        <div className="text-purple-300 text-lg">Loading subscription status...</div>
      </div>
    );
  }

  return (
    <section className="min-h-screen rounded-2xl  bg-gradient-to-b from-[#371238] to-[#2a0d2b] text-gray-100 px-4 py-6 md:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-2xl md:text-3xl font-bold text-white mb-6 md:mb-8">
          Subscription & Billing
        </h2>

        {/* Current Status */}
        <div className="bg-[#FCEBFF]/8 backdrop-blur-sm border border-purple-700/30 rounded-xl p-6 mb-8 shadow-lg">
          <div className="space-y-4">
            {state.isLifetimeMember && (
              <div className="flex items-center gap-3 text-lg font-medium text-[#22C55E]">
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                Lifetime Membership Active
              </div>
            )}

            {state.subscription?.active ? (
              <div className="text-lg">
                <span className="text-[#22C55E] font-semibold">
                  ✓ {state.subscription.plan} Plan Active
                </span>
                <div className="text-purple-300 mt-1">
                  Valid until:{" "}
                  <span className="text-white">
                    {new Date(state.subscription.paidTill).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-lg text-[#E60A0D] font-medium">
                ✗ No Active Subscription
              </div>
            )}

            {state.autoPayId && (
              <div className="text-sm text-[#22C55E] bg-[#22C55E]/10 px-3 py-1.5 rounded-lg inline-block">
                AutoPay is enabled (recurring billing)
              </div>
            )}
          </div>
        </div>

        {/* Plan Selection */}
        <div className="bg-[#FCEBFF]/8 backdrop-blur-sm border border-purple-700/30 rounded-xl p-6 mb-8 shadow-lg">
          <h3 className="text-xl font-semibold text-white mb-5">Choose Plan</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {state.isLifetimeMember ? null : (
              <label
                className={`
                  flex items-center p-4 rounded-lg border cursor-pointer transition-all
                  ${
                    state.selectedPlan === "membership"
                      ? "border-[#FA891A] bg-[#FA891A]/10"
                      : "border-purple-700/40 hover:border-purple-500/60"
                  }
                `}
              >
                <input
                  type="radio"
                  name="plan"
                  value="membership"
                  checked={state.selectedPlan === "membership"}
                  onChange={(e) =>
                    setState((prev) => ({ ...prev, selectedPlan: e.target.value }))
                  }
                  className="w-5 h-5 accent-[#FA891A]"
                />
                <div className="ml-3">
                  <div className="font-medium text-white">Lifetime Membership</div>
                  <div className="text-sm text-[#FA891A]">₹499 • One-time</div>
                </div>
              </label>
            )}

            {[
              { value: "1month", label: "Monthly", price: 199 },
              { value: "3month", label: "3 Months", price: 549 },
              { value: "6month", label: "6 Months", price: 1049 },
              { value: "12month", label: "12 Months", price: 1999 },
            ].map((p) => (
              <label
                key={p.value}
                className={`
                  flex items-center p-4 rounded-lg border cursor-pointer transition-all
                  ${
                    state.selectedPlan === p.value
                      ? "border-[#FA891A] bg-[#FA891A]/10"
                      : "border-purple-700/40 hover:border-purple-500/60"
                  }
                `}
              >
                <input
                  type="radio"
                  name="plan"
                  value={p.value}
                  checked={state.selectedPlan === p.value}
                  onChange={(e) =>
                    setState((prev) => ({ ...prev, selectedPlan: e.target.value }))
                  }
                  className="w-5 h-5 accent-[#FA891A]"
                />
                <div className="ml-3">
                  <div className="font-medium text-white">{p.label}</div>
                  <div className="text-sm text-[#FA891A]">₹{p.price}</div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={handleOneTimePayment}
            className="flex-1 px-6 py-3 bg-[#FA891A] hover:bg-orange-600 text-white font-medium rounded-lg transition-colors shadow-md"
          >
            Pay with Razorpay (One-time)
          </button>

          {state.autoPayId ? (
            <button
              onClick={handleCancelAutoPay}
              className="flex-1 px-6 py-3 bg-[#E60A0D] hover:bg-red-700 text-white font-medium rounded-lg transition-colors shadow-md"
            >
              Cancel AutoPay
            </button>
          ) : (
            <button
              onClick={handleEnableAutoPay}
              className="flex-1 px-6 py-3 bg-[#22C55E] hover:bg-green-600 text-white font-medium rounded-lg transition-colors shadow-md"
            >
              Enable AutoPay (Recurring)
            </button>
          )}
        </div>
      </div>
    </section>
  );
}