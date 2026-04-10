import { useState } from "react";

export default function CustomerFAQ() {
  const faqs = [
    {
      q: "How do I book a salon appointment?",
      a: "You can book appointments instantly by selecting a salon, service, date, and time — all in just a few clicks.",
    },
    {
      q: "Do I need to install an app?",
      a: "No app required. You can book and manage everything directly from the website on any device.",
    },
    {
      q: "Can I preview hairstyles before booking?",
      a: "Yes. Our AI hairstyle preview lets you try styles virtually before confirming your appointment.",
    },
    {
      q: "What if I need to cancel my appointment?",
      a: "You can easily cancel appointments from your dashboard. Any applicable salon policies are shown clearly before confirmation.",
    },
    {
      q: "Will I get reminders for my appointments?",
      a: "Yes. You’ll receive timely notifications and reminders so you never miss an appointment.",
    },
  ];

  const [faqState, setFaqState] = useState({
    activeIndex: null,
  });

  const toggleFaq = (index) => {
    setFaqState((prev) => ({
      ...prev,
      activeIndex: prev.activeIndex === index ? null : index,
    }));
  };

  return (
    <section className="bg-[#FCEBFF] py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        {/* HEADER */}
        <div className="mb-12 md:mb-16 text-center">
          <span className="inline-block text-[#FA891A] font-semibold tracking-wide uppercase text-sm md:text-base mb-3">
            FAQs
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-[#371238] mb-4 md:mb-6">
            Frequently Asked Questions
          </h2>
          <p className="text-lg md:text-xl text-gray-700 max-w-3xl mx-auto">
            Everything you need to know about booking and using NeoParlour as a customer.
          </p>
        </div>

        {/* MAIN LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">
          {/* LEFT IMAGE – hidden on mobile, appears from lg breakpoint */}
          <div className="hidden lg:block sticky top-24">
            <div className="rounded-2xl overflow-hidden shadow-2xl border-8 border-white/80">
              <img
                src="https://images.unsplash.com/photo-1556761175-5973dc0f32e7"
                alt="Happy customer at salon"
                className="w-full h-auto object-cover aspect-[4/5] lg:aspect-[3/4]"
              />
            </div>
          </div>

          {/* RIGHT – FAQ LIST */}
          <div className="space-y-4">
            {faqs.map((item, index) => (
              <div
                key={index}
                className={`rounded-xl overflow-hidden border border-gray-200 transition-all duration-300 ${
                  faqState.activeIndex === index
                    ? "bg-white shadow-lg border-[#FA891A]/30"
                    : "bg-white/70 hover:bg-white hover:shadow-md"
                }`}
                onClick={() => toggleFaq(index)}
              >
                <div
                  className={`flex items-center justify-between px-5 py-5 md:px-6 md:py-6 cursor-pointer ${
                    faqState.activeIndex === index
                      ? "bg-[#FA891A]/10"
                      : ""
                  }`}
                >
                  <h4 className="text-lg md:text-xl font-medium text-[#371238] pr-4">
                    {item.q}
                  </h4>
                  <span
                    className={`text-2xl md:text-3xl font-light transition-transform duration-300 flex-shrink-0 ${
                      faqState.activeIndex === index
                        ? "text-[#FA891A] rotate-180"
                        : "text-gray-500"
                    }`}
                  >
                    {faqState.activeIndex === index ? "−" : "+"}
                  </span>
                </div>

                <div
                  className={`overflow-hidden transition-all duration-400 ease-in-out ${
                    faqState.activeIndex === index
                      ? "max-h-96 opacity-100"
                      : "max-h-0 opacity-0"
                  }`}
                >
                  <div className="px-5 pb-6 md:px-6 md:pb-8 pt-1 text-gray-700 leading-relaxed">
                    {item.a}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}