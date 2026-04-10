import { useState } from "react";

export default function CustomerWhyChoose() {
  const points = [
    {
      step: "01",
      title: "Fast & Hassle-Free Booking",
      desc: "Book salon appointments instantly with real-time availability and zero waiting.",
    },
    {
      step: "02",
      title: "AI-Powered Confidence",
      desc: "Preview hairstyles using AI before booking and choose styles with confidence.",
    },
    {
      step: "03",
      title: "Secure & Rewarding Experience",
      desc: "Enjoy secure payments, booking history, loyalty points, and exclusive offers.",
    },
  ];

  // Using one useState + spread (even though not strictly needed here)
  const [hoverStates, setHoverStates] = useState({});

  const handleHover = (index, isHovering) => {
    setHoverStates((prev) => ({
      ...prev,
      [index]: isHovering,
    }));
  };

  return (
    <section id="whychoose" className="bg-[#FCEBFF] py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        {/* HEADER */}
        <div className="text-center mb-14 md:mb-16 lg:mb-20">
          <span className="inline-block px-4 py-1.5 bg-[#FA891A]/10 text-[#FA891A] font-semibold tracking-wide uppercase rounded-full text-sm md:text-base mb-4">
            Why Choose NeoParlour
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#371238] mb-5 md:mb-6">
            Designed for Modern Salon Customers
          </h2>
          <p className="text-lg md:text-xl text-gray-700 max-w-3xl mx-auto leading-relaxed">
            Everything you need for a smooth, secure, and premium salon experience
            — all in one platform.
          </p>
        </div>

        {/* CARDS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 lg:gap-10">
          {points.map((point, index) => (
            <div
              key={index}
              className={`
                relative rounded-2xl p-7 md:p-8 lg:p-9 
                bg-white border border-gray-100 
                shadow-sm hover:shadow-xl 
                transition-all duration-300 ease-out
                ${hoverStates[index] ? "scale-[1.03] border-[#FA891A]/30" : ""}
              `}
              onMouseEnter={() => handleHover(index, true)}
              onMouseLeave={() => handleHover(index, false)}
              onTouchStart={() => handleHover(index, true)}
              onTouchEnd={() => handleHover(index, false)}
            >
              {/* Step number badge */}
              <div
                className={`
                  absolute -top-5 left-6 md:left-8 
                  w-12 h-12 md:w-14 md:h-14 
                  flex items-center justify-center 
                  rounded-full font-bold text-xl md:text-2xl
                  bg-[#5b225d] text-white shadow-lg
                  ring-8 ring-[#FCEBFF]
                  transition-transform duration-300
                  ${hoverStates[index] ? "scale-110" : "scale-100"}
                `}
              >
                {point.step}
              </div>

              {/* Content */}
              <div className="pt-10 md:pt-12">
                <h4 className="text-xl md:text-2xl font-semibold text-[#371238] mb-4">
                  {point.title}
                </h4>
                <p className="text-gray-600 leading-relaxed text-base md:text-lg">
                  {point.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}