import React, { useEffect, useState } from 'react';
import OwnerHeader from './OwnerHeader';
import Overview from './Overview';
import OwnerAppointments from './Appointments';
import OwnerServices from './OwnerServices';
import Staff from './Staff';
import OwnerInventory from './OwnerInventory';
import Charts from './Charts';
import OwnerFeedback from './OwnerFeedback';
import HomeServices from './HomeServices';
import Subscription from './Subscription';
import OwnerMakeOffer from './OwnerMakeOffer';
import Chatbot from '../Chatbot';
import { ProfileModal } from './ProfileModal';
import QRCodeDisplay from './QRCodeDisplay';
import QRCodeModal from './QRCodeDisplay';

const TABS = [
  'Dashboard',
  'Appointments',
  'Services',
  'Staff',
  'Inventory',
  'Feedback',
  'Home Services',
  'Subscription',
  'Make Offer'
];



// ────────────────────────────────────────────────
// Main OwnerDashboard Component
// ────────────────────────────────────────────────
export default function OwnerDashboard() {
  const [state, setState] = useState({
    active: 'Dashboard',
    owner: null,
    locked: false,
    showMobileTabs: false,
    showProfileMenu: false,
    showProfileModal: false,
    showQRCode: false,
  });

  const token = localStorage.getItem('ownerToken');
  const qrSrc = state.owner?.qr_code;

  const downloadQr = () => {
    if (!qrSrc) {
      alert("No QR available");
      return;
    }
    const a = document.createElement("a");
    a.href = qrSrc;
    a.download = `${state.owner?.salon_name || "salon"}-qr.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  useEffect(() => {
    if (!token) {
      window.location.replace('/owner-login');
    }
  }, [token]);

  useEffect(() => {
    const cached = localStorage.getItem('owner');
    if (cached) {
      try {
        setState((prev) => ({ ...prev, owner: JSON.parse(cached) }));
      } catch {
        setState((prev) => ({ ...prev, owner: null }));
      }
    }
  }, []);

  useEffect(() => {
    const { owner } = state;
    if (!owner?.salonId || !token) return;

    fetch(`${import.meta.env.VITE_API_URL}/api/payments/status/${owner.salonId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((d) => {
        if (!d.subscription || !d.subscription.active) {
          setState((prev) => ({
            ...prev,
            locked: true,
            active: 'Subscription',
          }));
          setTimeout(() => {
            alert('Your subscription has expired. Please renew.');
          }, 300);
        }
      })
      .catch((err) => console.error(err));
  }, [state.owner, token]);

  const logout = () => {
    localStorage.removeItem('ownerToken');
    localStorage.removeItem('owner');
    window.location.replace('/');
  };

  const salonId = state.owner?.salonId || state.owner?.id || 'SALON-UNKNOWN';

  const renderContent = () => {
    if (state.locked && state.active !== 'Subscription') {
      return (
        <div className="text-center py-16 text-purple-300 px-4">
          <h2 className="text-2xl font-bold mb-4">Access Restricted</h2>
          <p className="text-lg">Please renew your subscription to access this section.</p>
        </div>
      );
    }
    switch (state.active) {
      case 'Dashboard': return <Overview owner={state.owner} salonId={salonId} token={token} />;
      case 'Appointments': return <OwnerAppointments salonId={salonId} token={token} />;
      case 'Services': return <OwnerServices salonId={salonId} token={token} />;
      case 'Staff': return <Staff salonId={salonId} token={token} />;
      case 'Inventory': return <OwnerInventory salonId={salonId} token={token} />;
      case 'Feedback': return <OwnerFeedback salonId={salonId} token={token} />;
      case 'Home Services': return <HomeServices salonId={salonId} token={token} />;
      case 'Subscription': return <Subscription salonId={salonId} token={token} />;
      case 'Make Offer': return <OwnerMakeOffer salonId={salonId} token={token} />;
      default: return <Overview owner={state.owner} salonId={salonId} token={token} />;
    }
  };

  return (
    <div className="min-h-screen mt-8 sm:mt-16 md:mt-18 lg:mt-12 w-full bg-white text-gray-100 flex flex-col">
      {/* Header – handled by OwnerHeader (should already be responsive) */}
      <OwnerHeader
        owner={state.owner}
        salonId={salonId}
        activeTab={state.active}
        setActiveTab={(tab) => {
          if (state.locked && tab !== 'Subscription') {
            alert('Please renew your subscription first.');
            return;
          }
          setState(prev => ({ ...prev, active: tab }));
        }}
        locked={state.locked}
        logout={logout}
        showProfileMenu={state.showProfileMenu}
        showQRCode={state.showQRCode}
        setShowQRCode={(val) => setState(prev => ({ ...prev, showQRCode: val }))}
        setShowProfileMenu={(val) => setState(prev => ({ ...prev, showProfileMenu: val }))}
        setShowProfileModal={(val) => setState(prev => ({ ...prev, showProfileModal: val, showProfileMenu: false }))}
        showMobileTabs={state.showMobileTabs}
        setShowMobileTabs={(val) => setState(prev => ({ ...prev, showMobileTabs: val }))}
      />

      {/* MAIN CONTENT */}
      <main className="flex-1 p-4 mt-12 sm:mt-12  md:mt-16 lg:mt-12 sm:p-6 lg:p-8 bg-white overflow-x-hidden">
        <div className="max-w-screen-2xl mx-auto w-full">
          {renderContent()}
        </div>
      </main>

      {/* Profile Modal */}
      <ProfileModal
        isOpen={state.showProfileModal}
        onClose={() => setState(prev => ({ ...prev, showProfileModal: false }))}
        owner={state.owner}
        salonId={salonId}
        qrSrc={qrSrc}
        downloadQr={downloadQr}
      />

      <QRCodeModal
        isOpen={state.showQRCode}
        onClose={() => setState(prev => ({ ...prev, showQRCode: false }))}
        qrSrc={qrSrc}
        downloadQr={downloadQr}
      />

      <Chatbot />
    </div>
  );
}