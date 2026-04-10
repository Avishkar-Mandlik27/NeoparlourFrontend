import React, { useEffect, useState } from 'react';
import logo from '../../assets/images/NeoParlourLogoWhite.png';
import Aos from 'aos';

const TABS = ["Offers", "Services", "Staff", "Feedback", "Appointments", "Analytics"];

export default function CustomerHeader({
  customer,
  activeTab,
  setActiveTab,
  showMobileTabs,
  setShowMobileTabs,
  logout,
  setShowProfileModal,
}) {
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  useEffect(() => {
    Aos.init({ duration: 600, easing: "ease-in-out", once: false });
  }, []);

  // Close profile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showProfileMenu && !event.target.closest('.profile-container')) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showProfileMenu]);

  const handleTabClick = (tab) => {
    setActiveTab(tab);
    setShowMobileTabs(false);
  };

  const customerName = customer?.full_name || customer?.name || customer?.user_name || "Customer";
  const customerInitial = customerName.charAt(0).toUpperCase();
  const shortName = customerName.split(' ')[0];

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

            {/* Left: Logo + Hamburger (Always Visible) */}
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
                alt="NeoParlour Logo"
                className="h-[4.5vh] sm:h-[4.8vh] w-auto object-contain min-h-[36px]"
              />

              <div className="flex flex-col">
                <h1 className="text-base sm:text-lg md:text-xl lg:text-2xl font-semibold text-white whitespace-nowrap">
                  {shortName ? `${shortName}'s Dashboard` : 'Customer Dashboard'}
                </h1>
                <p className="text-[10px] sm:text-xs text-purple-300 -mt-0.5 hidden xs:block">
                  Welcome to NeoParlour!
                </p>
              </div>
            </div>

            {/* Right: Circular Profile Selector */}
            <div className="profile-container relative flex-shrink-0">
              <button
                className="flex items-center gap-3 focus:outline-none"
                onClick={() => setShowProfileMenu(!showProfileMenu)}
              >
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-purple-700 flex items-center justify-center text-white font-semibold border border-purple-500/30 shadow-sm hover:border-[#FA891A] transition-colors">
                  {customerInitial}
                </div>
              </button>

              {/* Profile Dropdown Menu */}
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

      {/* Slide-in Menu (Works on Mobile + Laptop) */}
      {showMobileTabs && (
        <div
          className="fixed inset-0 z-[1000] bg-black/70"
          onClick={() => setShowMobileTabs(false)}
        >
          <div
            className="absolute left-0 top-0 h-full w-80 bg-[#371238] border-r border-purple-700/40 p-6 flex flex-col overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              className="absolute top-4 right-4 text-white text-5xl leading-none hover:text-[#FA891A]"
              onClick={() => setShowMobileTabs(false)}
            >
              ×
            </button>

            {/* Customer Info */}
            <div className="mb-8 pb-6 border-b border-purple-700/30 mt-2">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-purple-700 flex items-center justify-center text-2xl text-white font-semibold border border-purple-500/30">
                  {customerInitial}
                </div>
                <div>
                  <p className="font-bold text-xl text-white">{customerName}</p>
                  <p className="text-purple-300 text-sm">Customer Account</p>
                </div>
              </div>
            </div>

            {/* Navigation Tabs - Same for all screen sizes */}
            <div className="flex flex-col gap-2 flex-1">
              {TABS.map((tab) => (
                <button
                  key={tab}
                  onClick={() => handleTabClick(tab)}
                  className={`
                    text-left px-6 py-4 rounded-2xl text-base font-medium transition-all
                    ${activeTab === tab
                      ? 'bg-[#FA891A] text-white shadow-lg shadow-[#FA891A]/50'
                      : 'text-purple-200 hover:bg-white/10 hover:text-white'
                    }
                  `}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Logout Button */}
            <div className="mt-auto pt-6 border-t border-purple-700/30">
              <button
                onClick={() => {
                  setShowMobileTabs(false);
                  logout();
                }}
                className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded-2xl transition-all"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}