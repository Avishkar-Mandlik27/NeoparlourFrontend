import { useState } from "react";

import {
  CalendarDaysIcon,
  SparklesIcon,
  CpuChipIcon,
  ShieldCheckIcon,
  MapPinIcon,
  BellAlertIcon,
} from "@heroicons/react/24/outline";

export default function CustomerAbout() {
  const points = [
    {
      icon: CalendarDaysIcon,
      title: "Instant Appointment Booking",
      desc: "Book salon appointments in seconds with real-time availability.",
    },
    {
      icon: SparklesIcon,
      title: "AI Hairstyle Preview",
      desc: "Preview hairstyles virtually and choose with confidence.",
    },
    {
      icon: BellAlertIcon,
      title: "Smart Notifications",
      desc: "Get reminders and updates so you never miss an appointment.",
    },
    {
      icon: ShieldCheckIcon,
      title: "Secure & Private",
      desc: "Your bookings, history, and personal data are fully protected.",
    },
    {
      icon: MapPinIcon,
      title: "Discover Nearby Salons",
      desc: "Find top-rated salons near you with transparent pricing.",
    },
    {
      icon: CpuChipIcon,
      title: "Smooth Digital Experience",
      desc: "Designed to work seamlessly across mobile and desktop devices.",
    },
  ];

  // Single useState + spread (for card hover/focus states)
  const [activeStates, setActiveStates] = useState({});

  const handleInteraction = (index, isActive) => {
    setActiveStates((prev) => ({
      ...prev,
      [index]: isActive,
    }));
  };

  return (
    <section id="about" className="bg-[#FCEBFF] py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 xl:gap-20 items-start">
          {/* LEFT – Sticky intro */}
          <div className="lg:sticky lg:top-24 self-start">
            <span className="inline-block px-5 py-2 bg-[#FA891A]/10 text-[#FA891A] font-semibold tracking-wider uppercase rounded-full text-sm md:text-base mb-5">
              About NeoParlour
            </span>

            <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold text-[#371238] leading-tight mb-6 md:mb-8">
              Built for
              <br />
              Salon Customers
            </h2>

            <p className="text-lg md:text-xl text-gray-700 leading-relaxed mb-6">
              NeoParlour is a customer-first salon platform designed to remove
              friction from booking, discovery, and salon visits.
            </p>

            <p className="text-lg md:text-xl font-medium text-[#371238]/90 italic">
              Simple. Secure. Smart.
              <br />
              Everything you need for a smooth salon journey.
            </p>
          </div>

          {/* RIGHT – Feature points */}
          <div className="space-y-6 md:space-y-8">
            {points.map((item, index) => {
              const Icon = item.icon;
              return (
                <div
                  key={index}
                  className={`
                    group flex gap-5 md:gap-6 items-start 
                    p-6 md:p-7 lg:p-8 rounded-2xl bg-white 
                    border border-gray-100 shadow-sm 
                    hover:shadow-xl hover:border-[#FA891A]/30 
                    transition-all duration-300 ease-out
                    ${
                      activeStates[index]
                        ? "scale-[1.015] border-[#FA891A]/40 shadow-[#FA891A]/10"
                        : ""
                    }
                  `}
                  onMouseEnter={() => handleInteraction(index, true)}
                  onMouseLeave={() => handleInteraction(index, false)}
                  onTouchStart={() => handleInteraction(index, true)}
                  onTouchEnd={() => handleInteraction(index, false)}
                >
                  {/* Icon circle */}
                  <div
                    className={`
                      flex-shrink-0 w-14 h-14 md:w-16 md:h-16 
                      rounded-xl bg-[#FA891A]/10 flex items-center justify-center
                      text-[#371238] transition-transform duration-300
                      group-hover:scale-110
                    `}
                  >
                    <Icon className="w-7 h-7 md:w-8 md:h-8" />
                  </div>

                  {/* Text content */}
                  <div className="flex-1">
                    <h4 className="text-xl md:text-2xl font-semibold text-[#371238] mb-2 md:mb-3">
                      {item.title}
                    </h4>
                    <p className="text-gray-600 leading-relaxed text-base md:text-lg">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}