// FAQSection.jsx
import { useState } from 'react';

export default function FAQSection() {
  const faqs = [
    {
      q: 'Is this platform suitable for small salons?',
      a: 'Yes. The platform is designed to scale — from single-chair salons to multi-location businesses.',
    },
    {
      q: 'Do my customers need to install an app?',
      a: 'No. Customers can book appointments directly through a web link without installing anything.',
    },
    {
      q: 'How long does setup take?',
      a: 'Most salons are fully set up within minutes. Our team also helps with onboarding if needed.',
    },
    {
      q: 'Is my salon data secure?',
      a: 'Absolutely. We use enterprise-grade security, encrypted data storage, and secure cloud infrastructure.',
    },
    {
      q: 'Can I migrate from my existing system?',
      a: 'Yes. We support data migration and assist you in moving from your current booking or POS system.',
    },
  ];

  const [activeIndex, setActiveIndex] = useState(null);

  return (
    <section className="py-16 md:py-20 lg:py-24 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        {/* Header */}
        <div className="text-center mb-12 md:mb-16">
          <span className="inline-block px-5 py-1.5 bg-indigo-100 text-indigo-700 font-semibold tracking-wider uppercase text-xs sm:text-sm rounded-full mb-4">
            FAQs
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 md:mb-5">
            Frequently Asked Questions
          </h2>
          <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">
            Everything you need to know before getting started.
          </p>
        </div>

        {/* Main layout: image left + faq right (stack on mobile) */}
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          {/* Left - Image (hidden on very small screens or shown above on mobile) */}
          <div className="hidden lg:block relative rounded-2xl overflow-hidden shadow-2xl">
            <img
              src="https://images.unsplash.com/photo-1600948836101-f9ffda59d250?auto=format&fit=crop&q=80&w=800"
              alt="Salon professional consultation"
              className="w-full h-full object-cover"
            />
            {/* Optional overlay gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
          </div>

          {/* Right - FAQ Accordion */}
          <div className="space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = activeIndex === index;

              return (
                <div
                  key={index}
                  className={`
                    bg-white rounded-xl border border-gray-200 overflow-hidden
                    shadow-sm hover:shadow-md transition-all duration-200
                    ${isOpen ? 'shadow-md border-indigo-200' : ''}
                  `}
                >
                  <button
                    type="button"
                    onClick={() => setActiveIndex(isOpen ? null : index)}
                    className="w-full px-6 py-5 text-left flex items-center justify-between gap-4"
                  >
                    <h4 className="text-lg md:text-xl font-semibold text-gray-800 pr-4">
                      {faq.q}
                    </h4>

                    <span
                      className={`
                        flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full
                        text-xl font-bold transition-transform duration-300
                        ${isOpen ? 'bg-indigo-100 text-indigo-700 rotate-180' : 'bg-gray-100 text-gray-600'}
                      `}
                    >
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>

                  <div
                    className={`
                      px-6 pb-5 text-gray-600 leading-relaxed
                      transition-all duration-300 ease-in-out
                      ${isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0 overflow-hidden'}
                    `}
                  >
                    <p className="pt-1">{faq.a}</p>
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