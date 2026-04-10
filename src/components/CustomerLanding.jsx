// CustomerLanding.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import customerDemoVideo from '../assets/UserNeoparlour.mp4';
import CustomerNavbar from './CustomerNavbar';
import CustomerFeatures from './CustomerFeatures';
import CustomerAbout from './CustomerAbout';
import CustomerServices from './CustomerServices';
import CustomerFeedback from './CustomerFeedback';
import CustomerWhyChoose from './CustomerWhyChoose';
import CustomerFAQ from './CustomerFAQ';
import CustomerFooter from './CustomerFooter';
import SignupModal from './SignupModal';
import heroImage from "../assets/images/CustomerLanding.jpg";

export default function CustomerLanding() {
  const navigate = useNavigate();

  const [showSignup, setShowSignup] = useState(false);
  const [showDemoVideo, setShowDemoVideo] = useState(false);

  return (
    <>
      <CustomerNavbar onLogin={() => setShowSignup(true)} />

      {/* ================= CUSTOMER HERO ================= */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#371238]">
        {/* Background image + overlay */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url("${heroImage}")`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/80 to-black/90" />
        <div className="absolute inset-0 bg-gradient-radial from-[#FA891A]/10 via-transparent to-transparent opacity-40" />

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <h1
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-tight mb-6 bg-gradient-to-r from-[#FA891A] via-[#ffb366] to-[#FA891A] bg-clip-text text-transparent"
            data-aos="fade-down"
            data-aos-delay="100"
            data-aos-duration="1000"
          >
            Salon Booking Made Simple
          </h1>

          <p
            className="text-lg sm:text-xl md:text-2xl text-gray-200 max-w-3xl mx-auto mb-10 leading-relaxed"
            data-aos="fade-up"
            data-aos-delay="300"
          >
            Book appointments, preview hairstyles with AI, track loyalty points and enjoy a seamless salon experience.
          </p>

          <div
            className="flex flex-col sm:flex-row items-center justify-center gap-5 md:gap-6"
            data-aos="fade-up"
            data-aos-delay="500"
          >
            <button
              onClick={() => setShowSignup(true)}
              className="
                w-full sm:w-auto px-10 py-5 bg-[#FA891A] text-white font-bold rounded-full
                shadow-2xl hover:shadow-[#FA891A]/50 hover:bg-[#ff9a30] transition-all duration-300
                text-lg transform hover:-translate-y-1 active:scale-95
              "
              data-aos="zoom-in"
              data-aos-delay="700"
            >
              Book Appointment →
            </button>

            <button
              onClick={() => setShowDemoVideo(true)}
              className="
                w-full sm:w-auto px-10 py-5 border-2 border-[#FA891A] text-[#FA891A] font-bold rounded-full
                hover:bg-[#FA891A]/20 hover:text-white transition-all duration-300
                text-lg transform hover:-translate-y-1 active:scale-95
              "
              data-aos="zoom-in"
              data-aos-delay="800"
            >
              Watch Demo ▶
            </button>
          </div>
        </div>
      </section>

      {/* ================= PAGE SECTIONS ================= */}
      <main className="bg-[#371238]">
        <div data-aos="fade-up" id = "features" data-aos-delay="100">
          <CustomerFeatures />
        </div>
        <div data-aos="fade-up" id = "about" data-aos-delay="150">
          <CustomerAbout />
        </div>
        <div data-aos="fade-up" id = "services" data-aos-delay="200">
          <CustomerServices />
        </div>
        <div data-aos="fade-up" id = "feedback" data-aos-delay="250">
          <CustomerFeedback />
        </div>
        <div data-aos="fade-up" id = "whychoose" data-aos-delay="300">
          <CustomerWhyChoose />
        </div>
      </main>

      <div data-aos="fade-up" data-aos-delay="350">
        <CustomerFAQ />
      </div>

      <div data-aos="fade-up" data-aos-delay="100">
        <CustomerFooter />
      </div>

      {/* ================= SIGNUP MODAL ================= */}
      {showSignup && (
        <SignupModal
          defaultRole="customer"
          onClose={() => setShowSignup(false)}
        />
      )}

      {/* ================= DEMO VIDEO MODAL ================= */}
      {showDemoVideo && (
        <div
          className="fixed inset-0 bg-black/85 backdrop-blur-lg flex items-center justify-center z-[9999] p-4"
          onClick={() => setShowDemoVideo(false)}
        >
          <div
            className="bg-[#371238] rounded-2xl max-w-5xl w-full overflow-hidden shadow-2xl border border-[#FA891A]/20 relative"
            onClick={(e) => e.stopPropagation()}
            data-aos="zoom-in-up"
            data-aos-duration="600"
          >
            <button
              onClick={() => setShowDemoVideo(false)}
              className="absolute top-4 right-4 z-20 text-white text-3xl hover:text-[#FA891A] transition bg-black/60 rounded-full w-12 h-12 flex items-center justify-center backdrop-blur-sm"
            >
              ×
            </button>

            <video
              src={customerDemoVideo}
              controls
              autoPlay
              muted
              playsInline
              className="w-full h-auto max-h-[80vh] object-contain bg-black"
            >
              Your browser does not support the video tag.
            </video>
          </div>
        </div>
      )}
    </>
  );
}