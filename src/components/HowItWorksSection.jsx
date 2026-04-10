// HowItWorksSection.jsx
import React from 'react';

export default function HowItWorksSection() {
  const steps = [
    {
      step: '01',
      title: 'Set Up Your Salon',
      desc: 'Create your salon profile, services, staff, and availability in minutes.',
    },
    {
      step: '02',
      title: 'Accept Bookings & Payments',
      desc: 'Customers book online, choose staff, and pay securely without friction.',
    },
    {
      step: '03',
      title: 'Manage & Grow Effortlessly',
      desc: 'Track performance, reduce no-shows, and grow with smart insights.',
    },
  ];

  return (
    <section className="py-16 md:py-20 lg:py-24 bg-gradient-to-b from-gray-50 to-white overflow-hidden">
      {/* Subtle background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-100/30 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-indigo-100/30 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        {/* Header */}
        <div className="text-center mb-14 md:mb-16 lg:mb-20">
          <span className="inline-block px-5 py-2 bg-[#FCEBFF]/30 text-[#FA891A] font-semibold tracking-wider uppercase text-xs sm:text-sm rounded-full mb-4 border border-[#FA891A]/30">
            How It Works
          </span>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight mb-5 md:mb-6">
            Designed to Be Simple.
            <br className="hidden sm:block" />
            Built to Scale.
          </h2>

          <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Everything you need to run a modern salon — without complexity.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 relative">
          {steps.map((step, index) => (
            <div
              key={index}
              className={`
                group relative bg-white rounded-2xl p-7 md:p-8 
                shadow-md border border-gray-100/80
                hover:shadow-xl hover:shadow-indigo-200/30 hover:-translate-y-2
                transition-all duration-400 ease-out
              `}
            >
              {/* Step number circle */}
              <div className="absolute -top-5 left-8 md:left-10 bg-[#FA891A] text-white font-bold text-xl md:text-2xl w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center shadow-lg ring-8 ring-white">
                {step.step}
              </div>

              {/* Connecting line (hidden on mobile) */}
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-8 left-full w-full h-0.5 bg-gradient-to-r from-[#  ] to-[#ffaa44] -translate-y-1/2 z-0" />
              )}

              <div className="mt-10 md:mt-12">
                <h4 className="text-xl md:text-2xl font-semibold text-gray-800 mb-4 group-hover:text-[#FA891A] transition-colors">
                  {step.title}
                </h4>
                <p className="text-gray-600 leading-relaxed text-[15px] sm:text-base">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}