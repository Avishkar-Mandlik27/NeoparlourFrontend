// AboutSection.jsx
import React from 'react';
import {
  CalendarDaysIcon,
  UsersIcon,
  CubeIcon,
  CpuChipIcon,
  GiftIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';

export default function AboutSection() {
  const points = [
    {
      icon: CalendarDaysIcon,
      title: 'Smart Appointment Scheduling',
      desc: 'Real-time availability with zero conflicts and effortless booking.',
    },
    {
      icon: UsersIcon,
      title: 'Staff & Role Management',
      desc: 'Manage schedules, permissions, attendance, and productivity.',
    },
    {
      icon: CpuChipIcon,
      title: 'AI-Powered Experiences',
      desc: 'AI hairstyle previews that increase booking confidence.',
    },
    {
      icon: GiftIcon,
      title: 'Customer Loyalty Engine',
      desc: 'Built-in rewards, offers, and repeat-customer automation.',
    },
    {
      icon: CubeIcon,
      title: 'Inventory Control',
      desc: 'Track products, suppliers, and stock levels effortlessly.',
    },
    {
      icon: ChartBarIcon,
      title: 'Business Insights',
      desc: 'Visual reports that help owners make smarter decisions.',
    },
  ];

  return (
    <section id="about" className="py-16 px-5 md:px-8 lg:px-12 bg-gradient-to-br from-blue-50 to-indigo-50/70 relative overflow-hidden">
      {/* Decorative background blob */}
      <div className="absolute -top-12 -right-12 w-48 h-48 md:w-64 md:h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          {/* LEFT – Sticky-ish intro on large screens */}
          <div className="lg:sticky lg:top-24 space-y-6 lg:space-y-8 text-center lg:text-left">
            <span className="inline-block text-blue-600 font-semibold tracking-wide uppercase text-sm md:text-base">
              About the Platform
            </span>

            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight">
              Built to Simplify
              <br className="hidden sm:block" />
              Salon Operations
            </h2>

            <p className="text-lg md:text-xl text-gray-700 leading-relaxed max-w-2xl mx-auto lg:mx-0">
              Salon SaaS is a modern cloud platform designed to help salon owners manage bookings, staff, customers, and growth from a single, powerful dashboard.
            </p>

            <p className="text-base md:text-lg text-gray-600 font-medium italic max-w-2xl mx-auto lg:mx-0">
              No complexity. No juggling tools. Just one intelligent system built for real salon workflows.
            </p>
          </div>

          {/* RIGHT – Feature points */}
          <div className="grid sm:grid-cols-2 gap-6 md:gap-8">
            {points.map((item, index) => {
              const Icon = item.icon;
              return (
                <div
                  key={index}
                  className={`
                    group bg-white rounded-2xl p-6 md:p-7 shadow-md border border-blue-100/70
                    hover:shadow-xl hover:shadow-blue-200/30 hover:-translate-y-1.5
                    transition-all duration-300 ease-out
                  `}
                >
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-100 transition-colors">
                      <Icon className="w-7 h-7 md:w-8 md:h-8" />
                    </div>

                    <div className="flex-1">
                      <h4 className="text-lg md:text-xl font-semibold text-gray-800 mb-2.5">
                        {item.title}
                      </h4>
                      <p className="text-gray-600 leading-relaxed text-[15px] md:text-base">
                        {item.desc}
                      </p>
                    </div>
                  </div>

                  {/* Optional accent bar on hover */}
                  <div className="mt-4 h-1 w-12 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}