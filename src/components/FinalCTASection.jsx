// FinalCTASection.jsx
import React from 'react';

export default function FinalCTASection({ setShowDemoForm }) {
  return (
    <section className="relative py-16 md:py-20 lg:py-28 bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-700 text-white overflow-hidden">
      {/* Background decoration blobs */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute -top-20 -right-20 sm:-top-32 sm:-right-32 w-64 h-64 sm:w-96 sm:h-96 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 sm:-bottom-32 sm:-left-32 w-64 h-64 sm:w-96 sm:h-96 bg-white/10 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-6xl mx-auto px-5 sm:px-8 lg:px-12 text-center">
        <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight mb-5 md:mb-7">
          Ready to Modernize Your Salon?
        </h2>

        <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-indigo-100/90 max-w-3xl mx-auto mb-8 md:mb-10 lg:mb-12 leading-relaxed">
          Join forward-thinking salons using technology to deliver better experiences and grow effortlessly.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 md:gap-8">
          <button
            onClick={() => setShowDemoForm(true)}
            className={`
              w-full sm:w-auto min-w-[220px] px-8 py-4 text-base sm:text-lg md:text-xl 
              font-semibold rounded-xl shadow-lg
              bg-white text-indigo-700
              hover:bg-indigo-50 active:bg-indigo-100
              hover:-translate-y-1 hover:shadow-2xl
              focus:outline-none focus:ring-4 focus:ring-indigo-300/50
              transition-all duration-300 ease-out
            `}
          >
            Request a Free Demo
          </button>

          {/* Uncomment if you want the secondary CTA */}
          {/* <button
            className={`
              w-full sm:w-auto min-w-[220px] px-8 py-4 text-base sm:text-lg md:text-xl 
              font-semibold rounded-xl border-2 border-white/70
              hover:bg-white/10 active:bg-white/20
              focus:outline-none focus:ring-4 focus:ring-white/30
              transition-all duration-300 ease-out
            `}
          >
            Talk to Sales →
          </button> */}
        </div>

        <p className="mt-8 md:mt-10 text-indigo-200/80 text-sm sm:text-base">
          No credit card required • Free 14-day trial available
        </p>
      </div>
    </section>
  );
}