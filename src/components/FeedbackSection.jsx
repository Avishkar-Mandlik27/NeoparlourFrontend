// FeedbackSection.jsx
import React from 'react';

export default function FeedbackSection() {
  const feedbacks = [
    {
      name: 'Riya Sharma',
      role: 'Salon Owner',
      image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200',
      text: 'Managing appointments, staff, and payments is effortless now. This platform genuinely changed how my salon operates.',
    },
    {
      name: 'Arjun Mehta',
      role: 'Customer',
      image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=200',
      text: 'Booking services is incredibly smooth. I can choose my stylist, time slot, and pay online without any hassle.',
    },
    {
      name: 'Neha Kapoor',
      role: 'Salon Manager',
      image: 'https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?auto=format&fit=crop&q=80&w=200',
      text: 'Reports and inventory tracking save me hours every week. Everything feels organized and easy to manage.',
    },
  ];

  return (
    <section className="py-16 md:py-20 lg:py-24 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        {/* Header */}
        <div className="text-center mb-14 md:mb-16 lg:mb-20 max-w-3xl mx-auto">
          <span className="inline-block px-4 py-1.5 bg-pink-100 text-pink-600 font-semibold tracking-wider uppercase text-xs sm:text-sm rounded-full mb-4">
            Testimonials
          </span>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight mb-5 md:mb-6">
            Trusted by Salons. Loved by Customers.
          </h2>

          <p className="text-base sm:text-lg text-gray-600 leading-relaxed">
            Real experiences from professionals and clients using our platform.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {feedbacks.map((feedback, index) => (
            <div
              key={index}
              className={`
                group relative bg-white rounded-2xl p-7 md:p-8 shadow-lg border border-gray-100
                hover:shadow-2xl hover:-translate-y-2 transition-all duration-400 ease-out
              `}
            >
              {/* Decorative top gradient line */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 rounded-t-2xl" />

              {/* Large quote mark */}
              <div className="absolute top-5 right-6 text-6xl md:text-7xl font-bold text-gray-100 select-none leading-none">
                “
              </div>

              {/* Testimonial text */}
              <p className="text-gray-700 leading-relaxed text-[15px] sm:text-base md:text-[15.5px] lg:text-base mb-8 relative z-10">
                {feedback.text}
              </p>

              {/* Author */}
              <div className="flex items-center gap-4">
                <img
                  src={feedback.image}
                  alt={feedback.name}
                  className="w-12 h-12 md:w-14 md:h-14 rounded-full object-cover ring-2 ring-gray-100 shadow-sm"
                  loading="lazy"
                />
                <div>
                  <strong className="block text-gray-900 font-semibold text-base md:text-lg">
                    {feedback.name}
                  </strong>
                  <span className="text-sm text-gray-500 font-medium">
                    {feedback.role}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}