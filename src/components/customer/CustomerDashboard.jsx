import React, { useEffect, useState } from "react";
import Services from "./Services";
import Staff from "./Staff";
import Feedback from "./Feedback";
import Appointments from "./Appointments";
import CustomerOffers from "./CustomOffers";
import CustomerAnalytics from "./CustomerAnalytics";
import Chatbot from "../Chatbot";
import CustomerHeader from "./CustomerHeader";
import CustomerProfileModal from "./CustomerProfileModal";

export default function CustomerDashboard() {
  const [state, setState] = useState({
    activeTab: "Offers",
    showMobileTabs: false,
    customer: null,
    showProfileModal: false,
  });

  const { activeTab, showMobileTabs, customer, showProfileModal } = state;

  const salonId = localStorage.getItem("salonId") || "";
  const token = localStorage.getItem("customerToken") || "";

  // Redirect if no token
  useEffect(() => {
    if (!token) {
      window.location.replace("/customer-login");
    }
  }, [token]);

  // Load customer from localStorage
  useEffect(() => {
    const cached = localStorage.getItem("customer");
    if (cached) {
      try {
        setState((prev) => ({ ...prev, customer: JSON.parse(cached) }));
      } catch (err) {
        setState((prev) => ({ ...prev, customer: null }));
      }
    }
  }, []);

  const logout = () => {
    localStorage.removeItem("customer");
    localStorage.removeItem("customerToken");
    localStorage.removeItem("salonId");
    window.location.replace("/");
  };

  const setActiveTab = (tab) => {
    setState((prev) => ({ ...prev, activeTab: tab }));
  };

  const toggleMobileTabs = () => {
    setState((prev) => ({ ...prev, showMobileTabs: !prev.showMobileTabs }));
  };

  return (
    <div className="min-h-screen bg-[#371238] text-white font-poppins">
      <CustomerHeader
        customer={customer}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        showMobileTabs={showMobileTabs}
        setShowMobileTabs={toggleMobileTabs}
        logout={logout}
        setShowProfileModal={(val) => setState(prev => ({ ...prev, showProfileModal: val }))}
      />

      <main className="pt-20 pb-20 bg-white">
        <div className="max-w- mx-auto px-4 sm:px-6 lg:px-20 py-8">
          {activeTab === "Offers" && <CustomerOffers />}
          {activeTab === "Services" && <Services salonId={salonId} token={token} />}
          {activeTab === "Staff" && <Staff salonId={salonId} token={token} />}
          {activeTab === "Feedback" && <Feedback salonId={salonId} token={token} />}
          {activeTab === "Appointments" && (
            <Appointments salonId={salonId} customer={customer} token={token} />
          )}
          {activeTab === "Analytics" && (
            <CustomerAnalytics userId={customer?.id} salonId={salonId} />
          )}
        </div>
      </main>

      {/* Customer Profile Modal */}
      <CustomerProfileModal
        isOpen={showProfileModal}
        onClose={() => setState(prev => ({ ...prev, showProfileModal: false }))}
        customer={customer}
        token={token}
      />

      <Chatbot />
    </div>
  );
}