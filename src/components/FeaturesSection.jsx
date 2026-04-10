// FeaturesSection.jsx
import React from 'react';

export default function FeaturesSection() {
  const features = [
    {
      img: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=800',
      title: 'Smart Appointment Booking',
      desc: 'Real-time availability, zero conflicts, effortless scheduling.',
    },
    {
      img: 'https://images.unsplash.com/photo-1607746882042-944635dfe10e?auto=format&fit=crop&q=80&w=800',
      title: 'Loyalty & Retention',
      desc: 'Reward repeat customers with points, offers, and automation.',
    },
    {
      img: 'https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?auto=format&fit=crop&q=80&w=800',
      title: 'AI Hairstyle Preview',
      desc: 'Let customers preview styles before booking with AI.',
    },
    {
      img: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&q=80&w=800',
      title: 'Staff Management',
      desc: 'Shifts, attendance, payroll, and performance — all in one place.',
    },
    {
      img: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800',
      title: 'Analytics & Reports',
      desc: 'Track growth, revenue, and performance with clear dashboards.',
    },
    {
      img: 'https://images.unsplash.com/photo-1556157382-97eda2d62296?auto=format&fit=crop&q=80&w=800',
      title: 'Secure Platform',
      desc: 'Enterprise-grade security to protect customer and business data.',
    },
  ];

  return (
    <section
      id="features"
      className="py-12 md:py-16 lg:py-20 bg-white relative overflow-hidden"
    >
      {/* Background decorations – adjusted to work nicely on white background */}
      <div className="absolute -top-20 -right-20 w-64 h-64 md:w-96 md:h-96 bg-[#FA891A]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-20 w-80 h-80 bg-[#FA891A]/3 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10 px-5 sm:px-8 lg:px-12">
        {/* Header */}
        <div className="text-center mb-12 md:mb-14 lg:mb-16" data-aos="fade-up">
          <span className="inline-block px-5 py-2 bg-[#FCEBFF]/30 text-[#FA891A] font-semibold tracking-wider uppercase text-xs sm:text-sm rounded-full mb-4 border border-[#FA891A]/30">
            Platform Capabilities
          </span>

          <h2
            className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight mb-5 md:mb-6"
            data-aos="fade-up"
            data-aos-delay="100"
          >
            Built for Modern
            <br className="hidden sm:inline" /> Salon Businesses
          </h2>

          <p
            className="text-base sm:text-lg md:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed"
            data-aos="fade-up"
            data-aos-delay="200"
          >
            From booking to retention, from staff to insights — everything is designed to help salons operate smarter and grow faster.
          </p>

          <button
            type="button"
            className="mt-8 inline-flex items-center gap-2 px-8 py-4 bg-[#FA891A] hover:bg-[#ff9a30] text-white font-semibold rounded-xl shadow-lg hover:shadow-[#FA891A]/40 transition-all duration-300 text-base sm:text-lg transform hover:-translate-y-1"
            data-aos="fade-up"
            data-aos-delay="300"
          >
            Explore All Features →
          </button>
        </div>

        {/* Features Grid – adjusted text & border colors for white background */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 lg:gap-10">
          {features.map((feature, index) => (
            <div
              key={index}
              className={`
                group bg-white backdrop-blur-sm rounded-2xl overflow-hidden
                border border-gray-200 hover:border-[#FA891A]/40
                shadow-lg hover:shadow-2xl hover:shadow-[#FA891A]/20
                transition-all duration-400 ease-out
                flex flex-col h-full
              `}
              data-aos="fade-up"
              data-aos-delay={100 + index * 80}
            >
              {/* Image */}
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={feature.img}
                  alt={feature.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </div>

              {/* Content */}
              <div className="p-6 md:p-8 flex flex-col flex-grow">
                <h4 className="text-lg md:text-xl font-semibold text-gray-900 mb-3 group-hover:text-[#FA891A] transition-colors">
                  {feature.title}
                </h4>
                <p className="text-gray-600 leading-relaxed text-[15px] md:text-base flex-grow">
                  {feature.desc}
                </p>

                {/* Accent line */}
                <div className="mt-6 h-1 w-12 bg-gradient-to-r from-[#FA891A] to-[#ffaa44] rounded-full opacity-80 group-hover:opacity-100 group-hover:w-20 transition-all duration-400" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}