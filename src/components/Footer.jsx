// Footer.jsx
import React, { useState } from 'react';
import neoPaceLogo from "../assets/images/logo.png"; // ← same path as in CustomerFooter

export default function Footer({ setShowDemoForm }) {
  const [footerState, setFooterState] = useState({
    activeLink: null,
  });

  return (
    <footer className="relative bg-[#371238] text-gray-200 overflow-hidden">
      {/* Subtle decorative overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#371238] via-[#2e0e2e] to-[#4a1c4a] opacity-90 pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-6 md:px-8 lg:px-12 pt-12 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 md:gap-12 lg:gap-14">
          {/* Brand / Logo + Description */}
          <div className="space-y-5" data-aos="fade-up" data-aos-delay="100">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              <span className="text-white">Neo</span>
              <span className="text-white">Parlor</span>
            </h2>
            <p className="text-gray-300 leading-relaxed max-w-xs text-sm sm:text-base">
              All-in-one salon management platform for appointments, staff, loyalty, and growth.
            </p>
          </div>

          {/* ← NEW WRAPPER: Product + Company grouped together */}
          <div className="col-span-1 sm:col-span-2 lg:col-span-2 space-y-8 lg:space-y-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-10 lg:gap-12">
              {/* Product */}
              <div className="space-y-5 sm:space-y-6" data-aos="fade-right" data-aos-delay="200">
                <h4 className="text-lg font-semibold text-[#FA891A]">Product</h4>
                <ul className="space-y-3 text-gray-300 text-sm sm:text-base list-disc pl-5 sm:pl-6">
                  <li
                    data-aos="fade-up"
                    data-aos-delay="300"
                    className={`cursor-pointer hover:text-[#FA891A] transition-all duration-200 hover:translate-x-1.5 ${footerState.activeLink === 'features' ? 'text-[#FA891A] font-medium' : ''
                      }`}
                  >
                    Features
                  </li>
                  <li
                    data-aos="fade-up"
                    data-aos-delay="400"
                    className={`cursor-pointer hover:text-[#FA891A] transition-all duration-200 hover:translate-x-1.5 ${footerState.activeLink === 'howitswork' ? 'text-[#FA891A] font-medium' : ''
                      }`}
                  >
                    How It Works
                  </li>
                  <li
                    data-aos="fade-up"
                    data-aos-delay="500"
                    className={`cursor-pointer hover:text-[#FA891A] transition-all duration-200 hover:translate-x-1.5 ${footerState.activeLink === 'services' ? 'text-[#FA891A] font-medium' : ''
                      }`}
                  >
                    Services
                  </li>
                </ul>
              </div>

              {/* Company */}
              <div className="space-y-5 sm:space-y-6" data-aos="fade-left" data-aos-delay="200">
                <h4 className="text-lg font-semibold text-[#FA891A]">Company</h4>
                <ul className="space-y-3 text-gray-300 text-sm sm:text-base list-disc pl-5 sm:pl-6">
                  <li
                    data-aos="fade-up"
                    data-aos-delay="300"
                    className={`cursor-pointer hover:text-[#FA891A] transition-all duration-200 hover:translate-x-1.5 ${footerState.activeLink === 'about' ? 'text-[#FA891A] font-medium' : ''
                      }`}
                  >
                    About
                  </li>
                  <li
                    data-aos="fade-up"
                    data-aos-delay="400"
                    className={`cursor-pointer hover:text-[#FA891A] transition-all duration-200 hover:translate-x-1.5 ${footerState.activeLink === 'feedback' ? 'text-[#FA891A] font-medium' : ''
                      }`}
                  >
                    Testimonials
                  </li>
                  <li
                    data-aos="fade-up"
                    data-aos-delay="500"
                    className={`cursor-pointer hover:text-[#FA891A] transition-all duration-200 hover:translate-x-1.5 ${footerState.activeLink === 'faqSection' ? 'text-[#FA891A] font-medium' : ''
                      }`}
                  >
                    FAQs
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* CTA / Get Started */}
          <div className="space-y-5 sm:space-y-6" data-aos="fade-up" data-aos-delay="300">
            <h4 className="text-lg font-semibold text-[#FA891A]">Get Started</h4>
            <p className="text-gray-300 leading-relaxed text-sm sm:text-base">
              See how our platform helps salons grow faster.
            </p>

            <button
              onClick={() => setShowDemoForm(true)}
              className="
                mt-3 sm:mt-4 px-7 sm:px-8 py-3.5 rounded-full font-semibold text-white text-sm sm:text-base
                bg-[#FA891A] hover:bg-[#ff9a30]
                shadow-lg hover:shadow-[#FA891A]/40
                transition-all duration-300 ease-out
                transform hover:-translate-y-1 active:scale-95
                focus:outline-none focus:ring-2 focus:ring-[#FA891A]/60 focus:ring-offset-2 focus:ring-offset-[#371238]
              "
            >
              Request a Demo →
            </button>
          </div>
        </div>

        {/* Bottom copyright + NeoPace line */}
        <div
          className="mt-12 pt-8 border-t border-gray-700/50 text-center text-sm text-gray-400"
          data-aos="fade-up"
          data-aos-delay="600"
        >
          <div>© {new Date().getFullYear()} NeoParlor. All rights reserved.</div>

          <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 text-gray-300">
            <span>Developed & Powered by</span>

            <a
              href="https://neopaceinfotech.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 group hover:no-underline focus:outline-none border-0 focus:ring-2 focus:ring-[#FA891A]/50 rounded-sm"
            >
              <img
                src={neoPaceLogo}
                alt="NeoPace Infotech Logo"
                className="
        h-7 w-auto object-contain 
        transition-all duration-400 
        group-hover:scale-125 
        group-hover:rotate-6 
        group-hover:drop-shadow-[0_0_12px_rgba(250,137,26,0.6)]
      "
              />
              <span className="
      font-medium text-white 
      transition-all duration-400 
      group-hover:text-[#FA891A] 
      group-hover:animate-pulse
    ">
                NeoPace Infotech
              </span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}