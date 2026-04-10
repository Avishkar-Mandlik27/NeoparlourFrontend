import { useState } from "react";
import neoPaceLogo from "../assets/images/logo.png"; // adjust path if needed
import logo from "../assets/images/NeoParlourLogoWhite.png";

export default function CustomerFooter() {
  const [activeScroll, setActiveScroll] = useState({});

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (!el) return;

    const offset = el.offsetTop - (window.innerWidth < 768 ? 70 : 80);
    window.scrollTo({ top: offset, behavior: "smooth" });

    setActiveScroll((prev) => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setActiveScroll((prev) => ({ ...prev, [id]: false }));
    }, 800);
  };

  return (
    <footer className="bg-[#371238] text-gray-200 overflow-hidden">
      {/* Main footer content */}
      <div className="mx-auto max-w-7xl px-5 py-10 md:py-14 lg:py-20">
        <div className="grid grid-cols-1 gap-8 xs:grid-cols-2 lg:grid-cols-3 gap-y-10 lg:gap-y-0">
          {/* BRAND / About */}
          <div
            className="space-y-4 xs:col-span-2 lg:col-span-1"
            data-aos="fade-up"
            data-aos-delay="100"
          >
            <div
              className="flex items-end gap-2 sm:gap-2.5"
            >
              <img
                src={logo}
                alt="NeoParlour Logo"
                className="h-8 sm:h-9 md:h-[5vh] w-auto object-contain"
                data-aos="zoom-in"
                data-aos-duration="800"
                data-aos-delay="200"
              />

              <div
                className="flex items-baseline font-poppins"
                data-aos="fade-right"
                data-aos-duration="800"
                data-aos-delay="350"
              >
                <h3 className="text-xl sm:text-2xl md:text-[1.8rem] font-semibold tracking-wide text-white">
                  Neo
                </h3>
                <p className="text-xl sm:text-2xl md:text-[1.8rem] font-medium tracking-wide text-white">
                  Parlour
                </p>
              </div>
            </div>
            <p className="text-gray-300 leading-relaxed max-w-md text-base sm:text-[15px]">
              Book salon services, preview styles with AI, earn rewards, and
              enjoy a smooth salon experience.
            </p>
          </div>

          {/* Links container – grouped for nicer animation */}
          <div
            className="flex justify-around gap-8 md:gap-12"
            data-aos="fade-up"
            data-aos-delay="200"
          >
            {/* Explore */}
            <div>
              <h4 className="mb-4 text-lg font-semibold text-white">Explore</h4>
              <ul className="space-y-3 text-[15px] sm:text-base">
                <li>
                  <button
                    onClick={() => scrollTo("features")}
                    className={`block w-full text-left text-gray-300 hover:text-[#FA891A] transition-colors duration-200 ${activeScroll.features ? "text-[#FA891A] font-medium" : ""
                      }`}
                  >
                    Features
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => scrollTo("services")}
                    className={`block w-full text-left text-gray-300 hover:text-[#FA891A] transition-colors duration-200 ${activeScroll.services ? "text-[#FA891A] font-medium" : ""
                      }`}
                  >
                    Services
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => scrollTo("whychoose")}
                    className={`block w-full text-left text-gray-300 hover:text-[#FA891A] transition-colors duration-200 ${activeScroll.whychoose ? "text-[#FA891A] font-medium" : ""
                      }`}
                  >
                    Why Choose
                  </button>
                </li>
              </ul>
            </div>

            {/* Support */}
            <div>
              <h4 className="mb-4 text-lg font-semibold text-white">Support</h4>
              <ul className="space-y-3 text-[15px] sm:text-base">
                <li>
                  <button
                    onClick={() => scrollTo("about")}
                    className={`block w-full text-left text-gray-300 hover:text-[#FA891A] transition-colors duration-200 ${activeScroll.about ? "text-[#FA891A] font-medium" : ""
                      }`}
                  >
                    About
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => scrollTo("feedback")}
                    className={`block w-full text-left text-gray-300 hover:text-[#FA891A] transition-colors duration-200 ${activeScroll.feedback ? "text-[#FA891A] font-medium" : ""
                      }`}
                  >
                    Reviews
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => scrollTo("faq")}
                    className={`block w-full text-left text-gray-300 hover:text-[#FA891A] transition-colors duration-200 ${activeScroll.faq ? "text-[#FA891A] font-medium" : ""
                      }`}
                  >
                    FAQs
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* CTA */}
          <div
            className="space-y-5 xs:col-span-2 lg:col-span-1"
            data-aos="fade-up"
            data-aos-delay="300"
          >
            <h4 className="text-lg font-semibold text-white">Get Started</h4>
            <p className="text-gray-300 leading-relaxed text-[15px] sm:text-base">
              Book appointments instantly from top-rated salons near you.
            </p>

            <button
              onClick={() => scrollTo("services")}
              className="mt-2 inline-flex items-center px-6 py-3 bg-[#FA891A] hover:bg-[#e07818] text-white font-medium rounded-lg shadow-md transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-[#FA891A]/40 active:scale-100"
              data-aos="zoom-in"
              data-aos-delay="400"
            >
              Book Appointment →
            </button>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div
        className="border-t border-purple-800/40 bg-[#2a0d2c]"
        data-aos="fade-up"
        data-aos-delay="100"
      >
        <div className="mx-auto max-w-7xl px-5 py-6 text-center text-sm text-gray-400">
          <div>© {new Date().getFullYear()} NeoParlour. All rights reserved.</div>

          <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 text-gray-300">
            <span>Developed & Powered by</span>

            <a
              href="https://neopaceinfotech.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 group hover:no-underline focus:outline-none border-0 focus:ring-2 focus:ring-[#FA891A]/50 rounded-sm"
            >
              <img
                src={neoPaceLogo}
                alt="NeoPace Infotech Logo"
                className="
                  h-7 w-auto object-contain 
                  transition-all duration-400 
                  group-hover:scale-125 
                  group-hover:rotate-6 
                  group-hover:drop-shadow-[0_0_12px_rgba(250,137,26,0.6)]
                "
              />
              <span className="
                font-medium text-white 
                transition-all duration-400 
                group-hover:text-[#FA891A] 
                group-hover:animate-pulse
              ">
                NeoPace Infotech
              </span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}