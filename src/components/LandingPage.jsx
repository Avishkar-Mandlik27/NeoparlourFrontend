// Landing.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Chatbot from '../components/Chatbot';
import ownerDemoVideo from '../assets/Neoparlour Owner.mp4';
import AOS from 'aos';
import 'aos/dist/aos.css';
import AboutSection from './AboutSection';
import FeaturesSection from './FeaturesSection';
import ServicesSection from './ServicesSection';
import FeedbackSection from './FeedbackSection';
import RequestDemoForm from './RequestDemoForm';
import HowItWorksSection from './HowItWorksSection';
import FinalCTASection from './FinalCTASection';
import FAQSection from './FAQSection';
import SignupModal from './SignupModal';

export default function Landing() {
  const navigate = useNavigate();

  const [showDemoForm, setShowDemoForm] = useState(false);
  const [showDemoVideo, setShowDemoVideo] = useState(false);

  useEffect(() => {
    AOS.init({
      duration: 800,
      once: true,
      easing: 'ease-out',
      offset: 60,
    });
  }, []);

  const [showSignup, setShowSignup] = useState(false);

  return (
    <div className="w-full overflow-x-hidden text-gray-100 min-h-screen font-poppins">
      <Navbar onSignClick={() => setShowSignup(true)} />
      {showSignup && (
        <SignupModal
          onClose={() => setShowSignup(false)}
          defaultRole="owner"
        />
      )}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#371238] via-[#2e0e2e] to-[#4a1c4a]" />
        <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 text-center" data-aos="fade-up">
          <div className='flex flex-col'>
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-6xl xl:text-6xl font-extrabold leading-tight mb-2 bg-gradient-to-r from-[#FA891A] via-[#ffb366] to-[#FA891A] bg-clip-text text-transparent">
              All-in-One Salon
            </h1>
            <h1 className="text-4xl pb-3 sm:text-5xl md:text-6xl lg:text-6xl xl:text-6xl font-extrabold leading-tight mb-6 bg-gradient-to-r from-[#FA891A] via-[#ffb366] to-[#FA891A] bg-clip-text text-transparent">
              Management SaaS
            </h1>
          </div>

          <p className="text-lg sm:text-xl md:text-2xl lg:text-3xl opacity-90 mb-8 md:mb-10 max-w-4xl mx-auto" data-aos="fade-up" data-aos-delay="200">
            Appointments • Loyalty • AI Hairstyles • E-Commerce (coming soon)
          </p>

          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center" data-aos="fade-up" data-aos-delay="400">
            <button
              className="px-8 sm:px-10 py-4 sm:py-5 bg-[#FA891A] text-white font-bold rounded-full shadow-2xl hover:shadow-[#FA891A]/50 hover:bg-[#ff9a30] transition-all duration-300 text-base sm:text-lg transform hover:-translate-y-1"
              onClick={() => navigate('/customer')}
            >
              Explore as Customer →
            </button>

            <button
              className="px-8 sm:px-10 py-4 sm:py-5 border-2 border-[#FA891A] text-[#FA891A] font-bold rounded-full hover:bg-[#FA891A]/20 hover:text-white transition-all duration-300 text-base sm:text-lg transform hover:-translate-y-1"
              onClick={() => setShowDemoVideo(true)}
            >
              Salon Demo Video ▶
            </button>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <main className="relative z-10 w-full">
        <section id="features" className="bg-[#371238]/90" data-aos="fade-up">
          <FeaturesSection />
        </section>

        <section id="howitswork" className="bg-gradient-to-b from-[#371238] to-[#2e0e2e]" data-aos="fade-up">
          <HowItWorksSection />
        </section>

        <section id="about" className="bg-[#371238]/90" data-aos="fade-up">
          <AboutSection />
        </section>

        <section className="py-12 md:py-16 lg:py-20 bg-gradient-to-b from-[#2e0e2e] to-[#371238]" data-aos="fade-up">
          <div className="w-full max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
            <div className="flex flex-wrap justify-center gap-5 md:gap-8 lg:gap-10 text-base md:text-lg mb-8 md:mb-10 text-[#FA891A]">
              <div className="flex items-center gap-2"><span>✔</span> Trusted by 100+ Salons</div>
              <div className="flex items-center gap-2"><span>✔</span> AI-Powered Platform</div>
              <div className="flex items-center gap-2"><span>✔</span> Cloud Based</div>
              <div className="flex items-center gap-2"><span>✔</span> 24/7 Support</div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-10 lg:gap-12 text-center max-w-5xl mx-auto">
              <div data-aos="zoom-in" data-aos-delay="100">
                <div className="text-5xl md:text-6xl font-bold text-[#FA891A] mb-2">10K+</div>
                <p className="text-lg md:text-xl opacity-90">Appointments Managed</p>
              </div>
              <div data-aos="zoom-in" data-aos-delay="200">
                <div className="text-5xl md:text-6xl font-bold text-[#FA891A] mb-2">3×</div>
                <p className="text-lg md:text-xl opacity-90">Revenue Growth</p>
              </div>
              <div data-aos="zoom-in" data-aos-delay="300">
                <div className="text-5xl md:text-6xl font-bold text-[#FA891A] mb-2">98%</div>
                <p className="text-lg md:text-xl opacity-90">Customer Satisfaction</p>
              </div>
            </div>
          </div>
        </section>

        <section id="services" className="bg-[#371238]/90" data-aos="fade-up">
          <ServicesSection />
        </section>

        <section id="feedback" className="bg-gradient-to-b from-[#2e0e2e] to-[#371238]" data-aos="fade-up">
          <FeedbackSection />
        </section>

        <section id="finalCTA" className="bg-[#371238]" data-aos="fade-up">
          <FinalCTASection setShowDemoForm={setShowDemoForm} />
        </section>

        <section id="faqSection" className="bg-gradient-to-b from-[#371238] to-[#2e0e2e]" data-aos="fade-up">
          <FAQSection />
        </section>
      </main>

      <Footer setShowDemoForm={setShowDemoForm} />
      <Chatbot />

      {/* Request Demo Modal */}
      {showDemoForm && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[9999] p-4"
          onClick={() => setShowDemoForm(false)}
        >
          <div
            className="bg-[#371238] rounded-2xl w-full max-w-[95%] xs:max-w-md sm:max-w-lg md:max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl border border-[#FA891A]/30"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-gradient-to-r from-[#371238] to-[#4a1c4a] p-4 sm:p-6 text-white z-10 rounded-t-2xl flex items-center justify-between">
              <div>
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold">Request a Demo</h2>
                <p className="text-xs sm:text-sm opacity-90 mt-1">Experience NeoParlor</p>
              </div>
              <button
                onClick={() => setShowDemoForm(false)}
                className="text-2xl hover:text-[#FA891A] transition"
              >
                ×
              </button>
            </div>

            <div className="p-4 sm:p-6 md:p-8">
              <RequestDemoForm />
            </div>
          </div>
        </div>
      )}

      {/* Demo Video Modal */}
      {showDemoVideo && (
        <div
          className="fixed inset-0 bg-black/85 backdrop-blur-lg flex items-center justify-center z-[9999] p-4"
          onClick={() => setShowDemoVideo(false)}
        >
          <div
            className="bg-[#371238] rounded-2xl w-full max-w-[95%] sm:max-w-4xl md:max-w-5xl overflow-hidden shadow-2xl border border-[#FA891A]/20"
            onClick={(e) => e.stopPropagation()}
            data-aos="zoom-in"
          >
            <div className="relative">
              <button
                onClick={() => setShowDemoVideo(false)}
                className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 text-white text-2xl sm:text-3xl hover:text-[#FA891A] transition bg-black/60 rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center backdrop-blur-sm"
              >
                ×
              </button>

              <video
                src={ownerDemoVideo}
                controls
                autoPlay
                muted
                playsInline
                className="w-full h-auto max-h-[75vh] sm:max-h-[80vh] object-contain"
              >
                Your browser does not support the video tag.
              </video>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}