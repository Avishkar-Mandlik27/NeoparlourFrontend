import { useState } from "react";

export default function CustomerFeatures() {
  const features = [
    {
      img: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d",
      title: "Easy Appointment Booking",
      desc: "Book your salon visit in seconds with real-time availability.",
    },
    {
      img: "https://images.unsplash.com/photo-1607746882042-944635dfe10e",
      title: "AI Hairstyle Preview",
      desc: "Try hairstyles virtually before stepping into the salon.",
    },
    {
      img: "https://images.unsplash.com/photo-1515378791036-0648a3ef77b2",
      title: "Booking History",
      desc: "View past and upcoming appointments with full details.",
    },
    {
      img: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d",
      title: "Loyalty & Rewards",
      desc: "Earn points, discounts, and exclusive salon offers.",
    },
    {
      img: "https://images.unsplash.com/photo-1551288049-bebda4e38f71",
      title: "Smart Notifications",
      desc: "Never miss appointments or offers with timely alerts.",
    },
    {
      img: "https://images.unsplash.com/photo-1502920514313-52581002a659",
      title: "Nearby Salons",
      desc: "Discover top-rated salons near you with reviews and pricing.",
    },
  ];

  // single useState + spread operator (used for card hover states)
  const [hoverStates, setHoverStates] = useState({});

  const handleHover = (index, isHovering) => {
    setHoverStates((prev) => ({
      ...prev,
      [index]: isHovering,
    }));
  };

  return (
    <section id="features" className="bg-[#FCEBFF] py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 xl:gap-20 items-start">
          {/* LEFT – Intro / CTA column */}
          <div className="lg:sticky lg:top-24 self-start">
            <span className="inline-block px-5 py-2 bg-[#FA891A]/10 text-[#FA891A] font-semibold tracking-wider uppercase rounded-full text-sm md:text-base mb-5">
              Customer Experience
            </span>

            <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold text-[#371238] leading-tight mb-6 md:mb-8">
              Designed for
              <br />
              Salon Customers
            </h2>

            <p className="text-lg md:text-xl text-gray-700 leading-relaxed mb-8 md:mb-10 max-w-xl">
              Everything you need to book, explore styles, earn rewards, and
              enjoy a smooth salon journey.
            </p>

            <button
              className="
                inline-flex items-center px-7 py-4 
                bg-[#FA891A] hover:bg-[#e07818] 
                text-white font-semibold text-lg 
                rounded-xl shadow-lg 
                transition-all duration-300 
                hover:shadow-xl hover:scale-[1.03] 
                focus:outline-none focus:ring-4 focus:ring-[#FA891A]/40
              "
            >
              Explore Features →
            </button>
          </div>

          {/* RIGHT – Features grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className={`
                  group bg-white rounded-2xl overflow-hidden 
                  shadow-md border border-gray-100 
                  transition-all duration-300 ease-out
                  hover:shadow-2xl hover:border-[#FA891A]/30
                  ${
                    hoverStates[index]
                      ? "scale-[1.02] shadow-[#FA891A]/10 border-[#FA891A]/40"
                      : ""
                  }
                `}
                onMouseEnter={() => handleHover(index, true)}
                onMouseLeave={() => handleHover(index, false)}
                onTouchStart={() => handleHover(index, true)}
                onTouchEnd={() => handleHover(index, false)}
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={feature.img}
                    alt={feature.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="p-6 md:p-7">
                  <h4 className="text-xl md:text-2xl font-semibold text-[#371238] mb-3">
                    {feature.title}
                  </h4>
                  <p className="text-gray-600 leading-relaxed text-base md:text-lg">
                    {feature.desc}
                  </p>
                </div>

                {/* subtle bottom accent line on hover */}
                <div
                  className={`
                    h-1 bg-[#FA891A] w-full 
                    transform origin-left transition-transform duration-400
                    ${hoverStates[index] ? "scale-x-100" : "scale-x-0"}
                  `}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}