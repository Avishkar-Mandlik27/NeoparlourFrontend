// ServicesSection.jsx
import React from 'react';

export default function ServicesSection() {
  const services = [
    {
      img: 'https://images.unsplash.com/photo-1522337660859-02fbefca4702?auto=format&fit=crop&q=80&w=800',
      title: 'Precision Haircuts',
      desc: 'Modern styles tailored to face shape, trends, and lifestyle.',
    },
    {
      img: 'https://images.unsplash.com/photo-1600948836101-f9ffda59d250?auto=format&fit=crop&q=80&w=800',
      title: 'Signature Coloring',
      desc: 'Balayage, highlights, and custom color artistry.',
    },
    {
      img: 'https://images.unsplash.com/photo-1596178060671-7a80dc8059ea?auto=format&fit=crop&q=80&w=800',
      title: 'Skin Rituals',
      desc: 'Advanced facials designed to restore and rejuvenate.',
    },
    {
      img: 'https://images.unsplash.com/photo-1582095133179-bfd08e2fc6b3?auto=format&fit=crop&q=80&w=800',
      title: 'Nail Care Studio',
      desc: 'Luxury nail care with flawless finishes.',
    },
    {
      img: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=800',
      title: 'Spa Therapy',
      desc: 'Relaxation treatments crafted for total well-being.',
    },
    {
      img: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&q=80&w=800',
      title: 'Makeup Artistry',
      desc: 'Professional looks for events, weddings, and shoots.',
    },
  ];

  return (
    <section
      id="services"
      className="py-16 px-5 sm:px-8 lg:px-12 bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50/40 relative overflow-hidden"
    >
      {/* Subtle background decoration */}
      <div className="absolute inset-0 opacity-30 pointer-events-none">
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-pink-300/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-purple-300/20 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14 md:mb-16 lg:mb-20">
          <span className="inline-block px-5 py-1.5 bg-pink-100 text-pink-700 font-semibold tracking-wider uppercase text-xs sm:text-sm rounded-full mb-4">
            Services
          </span>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight mb-5 md:mb-6">
            Modern Salon Experiences
          </h2>

          <p className="text-base sm:text-lg md:text-xl text-gray-700 max-w-3xl mx-auto leading-relaxed">
            Built to deliver seamless salon services, both online and in-store.
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 lg:gap-10">
          {services.map((service, index) => (
            <div
              key={index}
              className={`
                group bg-white rounded-2xl overflow-hidden shadow-md border border-pink-100/70
                hover:shadow-xl hover:shadow-pink-200/40 hover:border-pink-200
                transition-all duration-400 ease-out
                flex flex-col h-full
              `}
            >
              {/* Image */}
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={service.img}
                  alt={service.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </div>

              {/* Content */}
              <div className="p-6 md:p-7 flex flex-col flex-grow">
                <h4 className="text-lg md:text-xl font-semibold text-gray-800 mb-3 group-hover:text-pink-700 transition-colors">
                  {service.title}
                </h4>
                <p className="text-gray-600 leading-relaxed text-[15px] md:text-base flex-grow">
                  {service.desc}
                </p>

                {/* Subtle accent bar */}
                <div className="mt-5 h-1 w-12 bg-gradient-to-r from-pink-500 to-rose-400 rounded-full opacity-70 group-hover:opacity-100 group-hover:w-20 transition-all duration-400" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}