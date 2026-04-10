import { useState } from "react";

export default function CustomerServices() {
  const services = [
    {
      img: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d",
      title: "Easy Appointment Booking",
      desc: "Book salon services instantly with real-time availability.",
    },
    {
      img: "https://images.unsplash.com/photo-1607746882042-944635dfe10e",
      title: "AI Hairstyle Preview",
      desc: "Preview hairstyles virtually before confirming your booking.",
    },
    {
      img: "https://images.unsplash.com/photo-1596178060671-7a80dc8059ea",
      title: "Spa & Wellness",
      desc: "Discover relaxing spa therapies and wellness services nearby.",
    },
    {
      img: "https://images.unsplash.com/photo-1582095133179-bfd08e2fc6b3",
      title: "Grooming & Styling",
      desc: "Professional grooming, styling, and beauty services.",
    },
    {
      img: "https://images.unsplash.com/photo-1556228720-195a672e8a03",
      title: "Product Recommendations",
      desc: "Explore salon-recommended beauty and care products.",
    },
    {
      img: "https://images.unsplash.com/photo-1502920514313-52581002a659",
      title: "Nearby Salons",
      desc: "Find top-rated salons near you with reviews and pricing.",
    },
  ];

  // Single useState + spread operator (for card interaction)
  const [cardStates, setCardStates] = useState({});

  const handleCardInteraction = (index, active) => {
    setCardStates((prev) => ({
      ...prev,
      [index]: active,
    }));
  };

  return (
    <section id="services" className="bg-[#FCEBFF] py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        {/* HEADER */}
        <div className="text-center mb-14 md:mb-16 lg:mb-20">
          <span className="inline-block px-5 py-2 bg-[#FA891A]/10 text-[#FA891A] font-semibold tracking-wider uppercase rounded-full text-sm md:text-base mb-4">
            Services
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#371238] mb-5 md:mb-6">
            Salon Services at Your Fingertips
          </h2>
          <p className="text-lg md:text-xl text-gray-700 max-w-3xl mx-auto leading-relaxed">
            Discover, compare, and book modern salon services — all from one
            seamless platform.
          </p>
        </div>

        {/* SERVICES GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 lg:gap-10">
          {services.map((service, index) => (
            <div
              key={index}
              className={`
                group relative bg-white rounded-2xl overflow-hidden 
                shadow-md hover:shadow-xl transition-all duration-300 ease-out
                border border-gray-100
                ${
                  cardStates[index]
                    ? "scale-[1.02] border-[#FA891A]/30 shadow-[#FA891A]/10"
                    : ""
                }
              `}
              onMouseEnter={() => handleCardInteraction(index, true)}
              onMouseLeave={() => handleCardInteraction(index, false)}
              onTouchStart={() => handleCardInteraction(index, true)}
              onTouchEnd={() => setTimeout(() => handleCardInteraction(index, false), 300)}
            >
              {/* Image */}
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={service.img}
                  alt={service.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              {/* Content */}
              <div className="p-6 md:p-7 lg:p-8">
                <h4 className="text-xl md:text-2xl font-semibold text-[#371238] mb-3 md:mb-4">
                  {service.title}
                </h4>
                <p className="text-gray-600 leading-relaxed text-base md:text-lg">
                  {service.desc}
                </p>
              </div>

              {/* Optional subtle accent bar on hover */}
              <div
                className={`
                  absolute bottom-0 left-0 right-0 h-1 bg-[#FA891A] 
                  transform origin-left transition-transform duration-400
                  ${cardStates[index] ? "scale-x-100" : "scale-x-0"}
                `}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}