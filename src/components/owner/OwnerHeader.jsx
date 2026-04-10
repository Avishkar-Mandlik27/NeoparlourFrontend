import React, { useEffect } from 'react';
import logo from '../../assets/images/NeoParlourLogoWhite.png';
import Aos from 'aos';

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

const capitalize = str => str.charAt(0).toUpperCase() + str.slice(1);

export default function OwnerHeader({
  owner,
  salonId,
  activeTab,
  setActiveTab,
  locked,
  logout,
  showProfileMenu,
  setShowProfileMenu,
  setShowProfileModal,
  showQRCode,
  setShowQRCode,
  showMobileTabs,
  setShowMobileTabs,
}) {
  useEffect(() => {
    Aos.init({ duration: 600, easing: "ease-in-out", once: false });

    const handleClickOutside = (event) => {
      if (showProfileMenu && !event.target.closest('.profile-container')) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showProfileMenu, setShowProfileMenu]);

  const handleTabClick = (tab) => {
    setActiveTab(tab);
    setShowMobileTabs(false);
  };

  return (
    <>
      {/* Main Header Bar */}
      <header
        className={`
          font-poppins w-full fixed top-0 z-[999] min-h-[64px]
          bg-gradient-to-b from-[#371238] to-[#2a0d2b] backdrop-blur-xl
          border-b border-purple-900/20
          transition-all duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.08)]
        `}
        data-aos="fade-down"
        data-aos-duration="800"
      >
        <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:max-w-[1400px]">
          <div className="flex items-center justify-between h-[10vh] min-h-[64px]">
            {/* Left: Logo + Name */}
            <div className="flex items-center gap-3 sm:gap-4 shrink-0">
              <button
                className="text-3xl text-white focus:outline-none"
                onClick={() => setShowMobileTabs(!showMobileTabs)}
                aria-label="Toggle menu"
              >
                {showMobileTabs ? '✕' : '☰'}
              </button>
              <img
                src={logo}
                alt="Logo"
                className="h-[4.5vh] sm:h-[4.8vh] w-auto object-contain min-h-[36px]"
              />
              <h1 className="text-lg sm:text-xl md:text-2xl font-semibold text-white whitespace-nowrap">
                {owner?.salon_name ? `${capitalize(owner.salon_name)}'s Dashboard` : 'NeoParlour'}
              </h1>
            </div>

            {/* Right: Profile Avatar */}
            <div className="profile-container relative">
              <button
                className="flex items-center gap-3 focus:outline-none"
                onClick={() => setShowProfileMenu(!showProfileMenu)}
              >
                <div className="w-10 h-10 rounded-full bg-purple-700/80 flex items-center justify-center text-white font-semibold border border-purple-500/30 shadow-sm">
                  {owner?.salon_name?.charAt(0)?.toUpperCase() || '?'}
                </div>
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-[#2a0d2b] border border-purple-700/50 rounded-lg shadow-xl z-50 py-1">
                  <button
                    className="w-full text-left px-4 py-2.5 text-sm text-purple-100 hover:bg-purple-900/40 transition-colors"
                    onClick={() => {
                      setShowProfileMenu(false);
                      setShowProfileModal(true);
                    }}
                  >
                    Profile
                  </button>
                  <button
                    className="w-full text-left px-4 py-2.5 text-sm text-purple-100 hover:bg-purple-900/40 transition-colors"
                    onClick={() => {
                      setShowQRCode(true);           // ← this opens the modal
                      setShowProfileMenu(false);     // close dropdown
                    }}
                  >
                    QR Code
                  </button>
                  <button
                    className="w-full text-left px-4 py-2.5 text-sm text-red-300 hover:bg-red-900/30 transition-colors"
                    onClick={() => {
                      setShowProfileMenu(false);
                      logout();
                    }}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Sidebar – now includes Profile option */}
      {showMobileTabs && (
        <div
          className="fixed inset-0 z-[1000] bg-black/60 md:flex"
          onClick={() => setShowMobileTabs(false)}
        >
          <div
            className="absolute left-0 top-0 h-full w-80 sm:w-96 bg-[#371238] border-r border-purple-700/40 p-6 flex flex-col overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* × Close button – top right */}
            <button
              className="absolute top-4 right-4 text-white text-5xl leading-none hover:text-[#FA891A] focus:outline-none z-10"
              onClick={() => setShowMobileTabs(false)}
              aria-label="Close menu"
            >
              ×
            </button>

            {/* Salon Info */}
            <div className="mb-4 pb-5 border-b flex gap-4 border-purple-700/30 mt-0">
              <div className='flex justify-center'>
                <button
                  className="flex items-center gap-3 focus:outline-none"
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                >
                  <div className="w-10 h-10 rounded-full bg-purple-700/80 flex items-center justify-center text-white border border-purple-500/30 shadow-sm">
                    {owner?.salon_name?.charAt(0)?.toUpperCase() || '?'}
                  </div>
                </button>
              </div>
              <div>
                <p className="font-bold text-xl text-white">{owner?.salon_name || 'Salon'}</p>
                <p className="text-sm text-purple-300 mt-1">{owner?.email || '—'}</p>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex flex-col gap-1 flex-1">
              {TABS.map((tab) => (
                <button
                  key={tab}
                  onClick={() => handleTabClick(tab)}
                  className={`
                    text-left px-5 py-3 rounded-xl text-base transition
                    ${activeTab === tab
                      ? 'bg-[#FA891A] text-white'
                      : 'text-purple-200 hover:bg-purple-900/40'
                    }
                    ${locked && tab !== 'Subscription' ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                  disabled={locked && tab !== 'Subscription'}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Bottom Buttons */}
            <div className="mt-3 flex flex-col gap-3">
              <button
                onClick={() => {
                  setShowMobileTabs(false);
                  logout();
                }}
                className="py-3 bg-[#E60A0D] hover:bg-red-700 text-white rounded-xl transition"
              >
                Logout
              </button>

              <button
                onClick={() => setShowMobileTabs(false)}
                className="py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-xl transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}