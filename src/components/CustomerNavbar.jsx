import { useEffect, useState } from "react";
import logo from "../assets/images/NeoParlourLogoWhite.png";

const SECTIONS = ["features", "about", "services", "feedback", "whychoose"];

export default function CustomerNavbar({ onLogin }) {
  const [uiState, setUiState] = useState({
    scrolled: false,
    activeTab: "",
    menuOpen: false,
  });

  useEffect(() => {
    const onScroll = () => {
      const scrollY = window.scrollY;

      let current = "";
      for (const id of SECTIONS) {
        const el = document.getElementById(id);
        if (!el) continue;

        const rect = el.getBoundingClientRect();
        if (rect.top <= 120 && rect.bottom >= 120) {
          current = id;
          break;
        }
      }

      setUiState((prev) => ({
        ...prev,
        scrolled: scrollY > 60,
        activeTab: current,
      }));
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll(); // initial check
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (!el) return;

    const offset = el.offsetTop - 80;
    window.scrollTo({ top: offset, behavior: "smooth" });
    setUiState((prev) => ({ ...prev, menuOpen: false }));
  };

  const toggleMenu = () => {
    setUiState((prev) => ({ ...prev, menuOpen: !prev.menuOpen }));
  };

  const navClasses = `
    fixed top-0 left-0 right-0 z-50
    transition-all duration-300
    ${uiState.scrolled
      ? "bg-[#371238]/95 backdrop-blur-md shadow-lg"
      : "bg-[#371238]/80 backdrop-blur-sm"}
  `;

  return (
    <nav className={navClasses}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 sm:h-16 md:h-20 items-center justify-between">
          {/* LEFT – Logo + Text */}
          <div
            className="flex items-end gap-2 sm:gap-2.5"
            data-aos="fade-down"
            data-aos-duration="900"
            data-aos-once="true"
            data-aos-delay="150"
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
              <h3 className="text-xl sm:text-2xl md:text-[1.5rem] font-semibold tracking-wide text-white">
                Neo
              </h3>
              <p className="text-xl sm:text-2xl md:text-[1.5rem] font-medium tracking-wide text-white">
                Parlour
              </p>
            </div>
          </div>

          {/* CENTER – Desktop Links */}
          <div className="hidden md:flex items-center gap-2 lg:gap-4 xl:gap-6">
            {SECTIONS.map((id, index) => (
              <button
                key={id}
                onClick={() => scrollTo(id)}
                className={`
                  px-3 py-2 md:px-4 md:py-2.5 
                  text-white/90 hover:text-white
                  font-medium text-sm md:text-base 
                  rounded-lg transition-colors duration-200
                  ${uiState.activeTab === id
                    ? "bg-[#FA891A]/20 text-[#FA891A]"
                    : "hover:bg-white/10"}
                `}
                data-aos="fade-down"
                data-aos-delay={`${300 + index * 80}`}
                data-aos-once="true"
              >
                {id.charAt(0).toUpperCase() + id.slice(1)}
              </button>
            ))}
          </div>

          {/* RIGHT – Login + Hamburger */}
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              onClick={onLogin}
              className={`
                hidden md:inline-flex items-center 
                px-5 sm:px-6 py-2 sm:py-2.5
                bg-[#FA891A] hover:bg-[#e07818]
                text-white font-medium text-sm sm:text-base 
                rounded-lg shadow-sm hover:shadow-md
                transition-all duration-300
                focus:outline-none focus:ring-4 focus:ring-[#FA891A]/40
              `}
              data-aos="fade-left"
              data-aos-duration="800"
              data-aos-delay="500"
              data-aos-once="true"
            >
              Login / Sign Up
            </button>

            <button
              className="md:hidden text-white p-1.5 sm:p-2 rounded-lg hover:bg-white/10 transition-colors"
              onClick={toggleMenu}
              aria-label="Toggle navigation menu"
              aria-expanded={uiState.menuOpen}
              data-aos="fade-left"
              data-aos-duration="800"
              data-aos-delay="600"
              data-aos-once="true"
            >
              <span className="text-2xl sm:text-3xl font-bold">
                {uiState.menuOpen ? "×" : "☰"}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE MENU – dropdown style like Navbar.jsx (no animations on items) */}
      {uiState.menuOpen && (
        <div
          className="
            md:hidden absolute top-full left-4 right-4 mt-2
            bg-[#371238] rounded-xl shadow-2xl py-5 px-5
            flex flex-col gap-3 z-[1200]
            border border-purple-800/30
          "
        >
          {SECTIONS.map((id) => (
            <button
              key={id}
              onClick={() => scrollTo(id)}
              className="
                w-full text-left px-5 py-3.5 rounded-lg
                text-white/95 font-medium text-base
                hover:bg-white/10 active:bg-white/15
                transition-colors duration-150
              "
            >
              {id.charAt(0).toUpperCase() + id.slice(1)}
            </button>
          ))}

          <button
            onClick={() => {
              onLogin();
              setUiState((prev) => ({ ...prev, menuOpen: false }));
            }}
            className="
              mt-2 w-full py-4 px-6
              bg-[#FA891A] hover:bg-[#e07818] active:bg-[#d06f15]
              text-white font-semibold text-base rounded-xl
              shadow-md transition-all duration-200
              hover:scale-[1.02] active:scale-[0.98]
            "
          >
            Login / Sign Up
          </button>
        </div>
      )}
    </nav>
  );
}