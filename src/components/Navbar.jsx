import { useEffect, useState } from 'react'
import logo from '../assets/images/NeoParlourLogo.png'
import Aos from 'aos'

const SECTIONS = ['features', 'about', 'services', 'feedback']

export default function Navbar({ onSignClick }) {
  const [scrolled, setScrolled] = useState(false)
  const [activeTab, setActiveTab] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    Aos.init({ duration: 600, easing: "ease-in-out", once: false });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveTab(entry.target.id);
          }
        });
      },
      {
        root: null,
        rootMargin: '-80px 0px -50% 0px', // adjust -80px to your navbar height
        threshold: 0.1,
      }
    );

    SECTIONS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (!el) return;

    const navbarHeight = 80; // match your navbar height
    const offset = el.getBoundingClientRect().top + window.scrollY - navbarHeight - 20; // extra buffer

    window.scrollTo({ top: offset, behavior: 'smooth' });
    setMenuOpen(false);
  };

  return (
    <nav
      className={`
        font-poppins w-full fixed
        top-0 z-[1000] h-[8vh] px-6 md:px-8
        flex items-center justify-between
        bg-white/85 backdrop-blur-xl border-b border-black/8
        transition-all duration-300
        ${scrolled ? 'bg-white/95 shadow-[0_10px_30px_rgba(0,0,0,0.12)]' : ''}
      `}
      data-aos="fade-down"
      data-aos-duration="800"
      data-aos-easing="ease-out"
    >
      {/* Left - Logo + Text */}
      <div
        className="flex items-center gap-2.5"
        data-aos="fade-right"
        data-aos-delay="200"
      >
        <img
          src={logo}
          alt="NeoParlour Logo"
          className="h-[5vh] w-auto object-contain"
        />
        <div className="flex font-poppins items-baseline">
          <h3 className="text-[1.5rem] font-semibold tracking-wide text-gray-900">
            Neo
          </h3>
          <p className="text-[1.5rem] font-medium tracking-wide text-gray-900 ml-1">
            Parlour
          </p>
        </div>
      </div>

      {/* Desktop Links */}
      <div
        className="hidden md:flex items-center justify-center gap-9 lg:gap-10"
        data-aos="fade-down"
        data-aos-delay="300"
      >
        {SECTIONS.map((id, index) => (
          <button
            key={id}
            onClick={() => scrollTo(id)}
            className={`
              relative px-1 py-1 text-sm lg:text-[0.95rem] font-medium text-gray-600
              transition-colors duration-200
              hover:text-[#554898]
              after:content-[''] after:absolute after:left-0 after:-bottom-[6px]
              after:h-[2px] after:bg-[#e83e6d] after:transition-all after:duration-250
              after:w-0 hover:after:w-full
              ${activeTab === id ? 'text-[#554898] font-semibold after:w-full' : ''}
            `}
            data-aos="fade-up"
            data-aos-delay={350 + index * 80}
          >
            {id.charAt(0).toUpperCase() + id.slice(1)}
          </button>
        ))}
      </div>

      {/* Right side - Sign button + Hamburger */}
      <div
        className="flex items-center gap-4 md:gap-6"
        data-aos="fade-left"
        data-aos-delay="400"
      >
        <button
          onClick={onSignClick}           // ← This is correct
          className="hidden md:flex items-center justify-center px-6 py-2.5 text-sm font-semibold rounded-3xl 
             border-2 border-[#e83e6d] text-[#e83e6d] hover:bg-[#e83e6d] hover:text-white 
             transition-all duration-300 hover:-translate-y-0.5 shadow-sm"
        >
          Sign Up / Login
        </button>

        {/* Mobile toggle */}
        <button
          className="md:hidden text-3xl text-gray-800 focus:outline-none"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? '✕' : '☰'}
        </button>


      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div
          className="
            md:hidden absolute top-[8vh] left-4 right-4
            bg-white rounded-2xl shadow-2xl py-5 px-5
            flex flex-col gap-3 z-[1200]
          "
          data-aos="fade-down"
          data-aos-duration="600"
          data-aos-easing="ease-out"
        >
          {SECTIONS.map((id, index) => (
            <button
              key={id}
              onClick={() => scrollTo(id)}
              className="
                w-full text-left px-4 py-3 rounded-xl
                text-gray-800 font-medium text-base
                hover:bg-gray-50 transition-colors duration-150
              "
              data-aos="fade-right"
              data-aos-delay={index * 80}
              data-aos-duration="500"
            >
              {id.charAt(0).toUpperCase() + id.slice(1)}
            </button>
          ))}

          <button
            onClick={() => {
              onSignClick();      // ← This is correct
              setMenuOpen(false);
            }}
            className="mt-3 w-full py-3.5 rounded-2xl font-semibold text-white text-base
             bg-gradient-to-r from-[#554898] to-[#e83e6d] hover:brightness-110 transition-all"
          >
            Sign Up / Login
          </button>
        </div>
      )}
    </nav>
  )
}