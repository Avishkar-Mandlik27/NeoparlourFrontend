import { useState } from "react";

export default function CustomerFeedback() {
  const feedbacks = [
    {
      name: "Priya Sharma",
      role: "Regular Customer",
      image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2",
      text: "Booking appointments is super easy now. No calls, no waiting. NeoParlour saved me so much time.",
    },
    {
      name: "Rahul Verma",
      role: "Premium User",
      image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d",
      text: "The AI hairstyle preview is amazing! I knew exactly what I wanted before visiting the salon.",
    },
    {
      name: "Anjali Patil",
      role: "Loyal Customer",
      image: "https://images.unsplash.com/photo-1547425260-76bcadfb4f2c",
      text: "I love the reminders and loyalty rewards. It genuinely feels like salons care about customers.",
    },
  ];

  // Using one useState + spread (for hover / focus states)
  const [cardStates, setCardStates] = useState({});

  const toggleHover = (index, isActive) => {
    setCardStates((prev) => ({
      ...prev,
      [index]: isActive,
    }));
  };

  return (
    <section id="feedback" className="bg-[#FCEBFF] py-16 md:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
        {/* HEADER */}
        <div className="text-center mb-14 md:mb-16 lg:mb-20">
          <span className="inline-block px-5 py-2 bg-[#FA891A]/10 text-[#FA891A] font-semibold tracking-wide uppercase rounded-full text-sm md:text-base mb-4">
            Testimonials
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#371238] mb-5 md:mb-6">
            Loved by Customers
          </h2>
          <p className="text-lg md:text-xl text-gray-700 max-w-3xl mx-auto">
            Real experiences from customers using NeoParlour for their salon journeys.
          </p>
        </div>

        {/* FEEDBACK CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 lg:gap-10">
          {feedbacks.map((feedback, index) => (
            <div
              key={index}
              className={`
                relative bg-white rounded-2xl p-7 md:p-8 lg:p-9 
                shadow-md hover:shadow-2xl 
                border border-gray-100 
                transition-all duration-300 ease-out
                ${cardStates[index] ? "scale-[1.02] border-[#FA891A]/40 shadow-[#FA891A]/10" : ""}
              `}
              onMouseEnter={() => toggleHover(index, true)}
              onMouseLeave={() => toggleHover(index, false)}
              onTouchStart={() => toggleHover(index, true)}
              onTouchEnd={() => toggleHover(index, false)}
            >
              {/* Quote mark */}
              <div className="absolute -top-5 left-8 text-6xl md:text-7xl text-[#FA891A]/20 font-serif leading-none pointer-events-none">
                “
              </div>

              {/* Testimonial text */}
              <p className="text-gray-700 text-base md:text-lg leading-relaxed mb-8 md:mb-10">
                {feedback.text}
              </p>

              {/* Author */}
              <div className="flex items-center gap-4">
                <img
                  src={feedback.image}
                  alt={feedback.name}
                  className="w-14 h-14 md:w-16 md:h-16 rounded-full object-cover ring-4 ring-white shadow-sm"
                />
                <div>
                  <strong className="block text-[#371238] font-semibold text-lg md:text-xl">
                    {feedback.name}
                  </strong>
                  <span className="text-gray-600 text-sm md:text-base">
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