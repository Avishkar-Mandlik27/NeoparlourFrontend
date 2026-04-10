// RequestDemoForm.jsx
import React, { useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const isValidName = (name) => /^[A-Z][a-zA-Z ]+$/.test(name.trim());

const isValidBusinessEmail = (email) => {
  const allowedDomains = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com'];
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regex.test(email)) return false;
  const domain = email.split('@')[1]?.toLowerCase();
  return allowedDomains.includes(domain);
};

const isValidIndianMobile = (mobile) => /^91\d{10}$/.test(mobile);

export default function RequestDemoForm() {
  const [formState, setFormState] = useState({
    fullName: '',
    email: '',
    business: '',
    phone: '',
    address: '',
    loading: false,
    submitted: false,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === 'phone') {
      let cleaned = value.replace(/\D/g, '');
      if (!cleaned.startsWith('91')) cleaned = '91' + cleaned.replace(/^91/, '');
      if (cleaned.length > 12) cleaned = cleaned.slice(0, 12);
      setFormState((prev) => ({ ...prev, phone: cleaned }));
      return;
    }

    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  async function handleSubmit(e) {
    e.preventDefault();

    if (!isValidName(formState.fullName)) {
      toast.error('Please enter a valid name (start with capital letter)');
      return;
    }

    if (!isValidBusinessEmail(formState.email)) {
      toast.error('Please enter a valid email like name@gmail.com');
      return;
    }

    const cleanedPhone = formState.phone.replace(/\D/g, '');
    if (!isValidIndianMobile(cleanedPhone)) {
      toast.error('Phone number must be 91 + 10 digits');
      return;
    }

    if (!formState.business.trim()) {
      toast.error('Salon / Business name is required');
      return;
    }

    if (!formState.address.trim()) {
      toast.error('Address is required');
      return;
    }

    setFormState((prev) => ({ ...prev, loading: true }));

    try {
      const payload = {
        fullName: formState.fullName,
        email: formState.email,
        business: formState.business,
        phone: cleanedPhone,
        address: formState.address,
        createdAt: Date.now(),
      };

      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/admin/demo-requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json?.error || 'Failed to submit request');
      }

      setFormState((prev) => ({ ...prev, submitted: true }));
      toast.success('Demo request submitted successfully!');
    } catch (err) {
      toast.error(err.message || 'Failed to submit. Please try again.');
    } finally {
      setFormState((prev) => ({ ...prev, loading: false }));
    }
  }

  if (formState.submitted) {
    return (
      <div className="text-center py-8 px-4 max-w-sm mx-auto">
        <div className="bg-[#FCEBFF]/90 border border-[#FA891A]/40 rounded-xl p-6 shadow-md">
          <h3 className="text-2xl font-bold text-[#371238] mb-3">Thank You!</h3>
          <p className="text-[#371238] text-base leading-relaxed">
            Your demo request has been received.
            <br />
            We'll contact you soon.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[95%] xs:max-w-md sm:max-w-lg md:max-w-xl mx-auto px-4 xs:px-5 sm:px-6 py-5 xs:py-6 sm:py-8 md:py-10">
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl border border-[#FA891A]/20 overflow-hidden">
        <div className="px-5 xs:px-6 sm:px-8 py-6 xs:py-7 sm:py-9 md:py-10">
          <h3 className="text-xl xs:text-2xl sm:text-2.5xl md:text-3xl font-bold text-center text-[#371238] mb-2 sm:mb-3">
            Request a Free Demo
          </h3>
          <p className="text-center text-gray-700 mb-5 sm:mb-7 text-sm sm:text-base px-2 sm:px-0">
            Experience the full power of NeoParlor salon management
          </p>

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
            <input
              type="text"
              name="fullName"
              placeholder="Full Name"
              value={formState.fullName}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-[#FA891A] focus:ring-2 focus:ring-[#FA891A]/30 outline-none transition-all text-sm sm:text-base placeholder-gray-500 bg-white"
            />

            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={formState.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-[#FA891A] focus:ring-2 focus:ring-[#FA891A]/30 outline-none transition-all text-sm sm:text-base placeholder-gray-500 bg-white"
            />

            <input
              type="text"
              name="business"
              placeholder="Salon / Business Name"
              value={formState.business}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-[#FA891A] focus:ring-2 focus:ring-[#FA891A]/30 outline-none transition-all text-sm sm:text-base placeholder-gray-500 bg-white"
            />

            <input
              type="tel"
              name="phone"
              placeholder="Phone (91XXXXXXXXXX)"
              value={formState.phone}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-[#FA891A] focus:ring-2 focus:ring-[#FA891A]/30 outline-none transition-all text-sm sm:text-base placeholder-gray-500 bg-white"
            />

            <input
              type="text"
              name="address"
              placeholder="Address"
              value={formState.address}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:border-[#FA891A] focus:ring-2 focus:ring-[#FA891A]/30 outline-none transition-all text-sm sm:text-base placeholder-gray-500 bg-white"
            />

            <button
              type="submit"
              disabled={formState.loading}
              className={`
                w-full py-3 sm:py-3.5 px-6 mt-3 rounded-full font-semibold text-white text-sm sm:text-base
                transition-all duration-300 ease-out shadow-md
                ${formState.loading
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-[#FA891A] hover:bg-[#ff9a30] hover:shadow-[#FA891A]/50 transform hover:-translate-y-1 active:scale-95'
                }
              `}
            >
              {formState.loading ? 'Sending…' : 'Request Demo'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}