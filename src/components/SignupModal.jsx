// SignupModal.jsx
import React, { useState, useEffect } from "react";
import { Html5Qrcode } from "html5-qrcode";
import logowhite from "../assets/images/NeoParlourLogoWhite.png";

// ─── VALIDATION HELPERS ──────────────────────────────────────
const isValidCustomerName = (name) =>
  /^[A-Z][a-z]+(?: [A-Z][a-z]+)*$/.test(name.trim());

const isValidCustomerEmail = (email) => {
  if (!email) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const isValidCustomerMobile = (mobile) => /^91\d{10}$/.test(mobile);

const isValidOwnerName = (name) =>
  /^[A-Z][a-z]+(?: [A-Z][a-z]+)*$/.test(name.trim());

const isValidBusinessEmail = (email) => {
  const allowed = ["gmail.com", "yahoo.com", "outlook.com", "hotmail.com"];
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return false;
  const domain = email.split("@")[1]?.toLowerCase();
  return allowed.includes(domain);
};

const isValidIndianMobile = (mobile) => /^91\d{10}$/.test(mobile);

const isValidPassword = (password) => password.length >= 5 && password.length <= 10;

// ─── MAIN COMPONENT ──────────────────────────────────────────
export default function SignupModal({ onClose, defaultRole = "roles" }) {
  const [showScanner, setShowScanner] = useState(false);
  const [step, setStep] = useState(defaultRole);

  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [devOtp, setDevOtp] = useState(null);
  const [salonId, setSalonId] = useState("");
  const [loading, setLoading] = useState(false);

  const [showOwnerLogin, setShowOwnerLogin] = useState(true);

  const [ownerForm, setOwnerForm] = useState({
    owner_name: "",
    salon_name: "",
    email: "",
    mobile: "",
    address: "",
    password: "",
  });

  const [distForm, setDistForm] = useState({
    name: "",
    email: "",
    password: "",
    address: "",
    mobile: "",
  });
  const [distMode, setDistMode] = useState("login");
  const [ownerName, setOwnerName] = useState(localStorage.getItem("ownerName") || null);

  // Close modal when pressing ESC key
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  // ─── CUSTOMER OTP FLOW ───────────────────────────────────────
  async function sendOtp() {
    if (!isValidCustomerName(fullName)) {
      alert("Enter name like: Nilesh Pulate (First letter capital, only letters)");
      return;
    }
    if (!isValidCustomerEmail(email)) {
      alert("Enter valid email like: nilesh@gmail.com");
      return;
    }
    const cleaned = mobile.replace(/\D/g, "");
    if (!isValidCustomerMobile(cleaned)) {
      alert("Mobile must be exactly like: 918767542209 (91 + 10 digits)");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile: cleaned }),
      });
      const data = await res.json();
      if (data?.error) {
        alert(data.error);
      } else {
        setDevOtp(data?.otp || null);
        setStep("customer-verify");
      }
    } catch (err) {
      alert("Server error while sending OTP");
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp() {
    const cleaned = mobile.replace(/\D/g, "");
    if (!otp) return alert("Enter OTP");
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile: cleaned, otp, full_name: fullName, email }),
      });
      const data = await res.json();
      if (data?.error) {
        alert(data.error);
      } else {
        localStorage.setItem("customerToken", data.token);
        localStorage.setItem("customer", JSON.stringify(data.user));
        setStep("salon");
      }
    } catch {
      alert("Verify error");
    } finally {
      setLoading(false);
    }
  }

  async function enterSalon() {
    if (!salonId.trim()) return alert("Enter Salon ID");
    setLoading(true);

    const token = localStorage.getItem("customerToken");

    try {
      
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/verify-salon`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ salonId: salonId.trim() }),
      });
      const data = await res.json();
      if (!res.ok) return alert(data.message || "Invalid Salon ID");

      localStorage.setItem("salonId", salonId.trim());
      window.location.href = "/customer/dashboard";
    } catch {
      const msg = err.response?.data?.error || err.message || "Unknown error";
      console.error("Salon verification error:", err);
      alert(`Server error: ${msg}`);
    } finally {
      setLoading(false);
    }
  }

  async function startQrScanner() {
    setShowScanner(true);
    setTimeout(async () => {
      const html5QrCode = new Html5Qrcode("qr-reader");
      try {
        await html5QrCode.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: 220 },
          (decodedText) => {
            setSalonId(decodedText);
            alert("QR scanned successfully!");
            html5QrCode.stop();
            setShowScanner(false);
          }
        );
      } catch (err) {
        alert("Camera permission denied or not available");
      }
    }, 300);
  }

  // ─── OWNER FLOW ──────────────────────────────────────────────
  async function submitOwner(e) {
    e.preventDefault();
    const { owner_name, salon_name, email, mobile, password } = ownerForm;

    if (!isValidOwnerName(owner_name)) {
      alert("Name must start with capital letter and contain only letters");
      return;
    }
    if (!isValidBusinessEmail(email)) {
      alert("Please enter valid email (gmail/yahoo/outlook/hotmail only)");
      return;
    }
    const cleanedMobile = mobile.replace(/\D/g, "");
    if (!isValidIndianMobile(cleanedMobile)) {
      alert("Mobile must be 91 + 10 digits");
      return;
    }
    if (!isValidPassword(password)) {
      alert("Password must be 5–10 characters");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/owner/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...ownerForm, mobile: cleanedMobile }),
      });
      const data = await res.json();
      if (data?.error) alert(data.error);
      else {
        alert("Thanks! Admin will review and approve your salon.");
        onClose();
      }
    } catch {
      alert("Server error");
    } finally {
      setLoading(false);
    }
  }

  async function ownerLogin(identifier, password) {
    if (!identifier || !password) return alert("Enter credentials");
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/owner/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (data?.error) {
        alert(data.error);
      } else {
        localStorage.setItem("ownerToken", data.token);
        localStorage.setItem("owner", JSON.stringify(data.owner));
        onClose();
        window.location.href = "/owner/dashboard";
      }
    } catch {
      alert("Server error");
    } finally {
      setLoading(false);
    }
  }

  // ─── DISTRIBUTOR FLOW ────────────────────────────────────────
  async function distributorRegister(e) {
    e.preventDefault();
    const { name, email, password } = distForm;
    if (!name || !email || !password) return alert("Name, email & password required");
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/distributors/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(distForm),
      });
      const d = await res.json();
      if (!res.ok) return alert(d.error || "Register failed");
      alert("Registered successfully. Admin will review.");
      setDistMode("login");
      setDistForm({ name: "", email: "", password: "", address: "", mobile: "" });
    } catch {
      alert("Network error");
    } finally {
      setLoading(false);
    }
  }

  async function distributorLogin(e) {
    e.preventDefault();
    const { email, password } = distForm;
    if (!email || !password) return alert("Email & password required");
    setLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/distributors/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const d = await res.json();
      if (!res.ok) return alert(d.error || "Login failed (maybe not approved yet)");
      localStorage.setItem("distributorToken", d.token);
      localStorage.setItem("distributor", JSON.stringify(d.distributor));
      onClose();
      window.location.href = "/distributor/dashboard";
    } catch {
      alert("Network error");
    } finally {
      setLoading(false);
    }
  }

  // ─── RENDER ──────────────────────────────────────────────────
  // ─── RENDER ──────────────────────────────────────────────────
  return (
    <div
      className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-lg flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl 
                   bg-gradient-to-b from-purple-950 to-purple-900 
                   rounded-3xl shadow-2xl overflow-hidden flex flex-col font-poppins
                   max-h-[92vh] md:max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-20 bg-gradient-to-b from-purple-950 to-transparent px-6 pt-6 pb-4 flex items-center justify-between border-b border-white/10">
          <img
            src={logowhite}
            alt="NeoParlour"
            className="h-11 w-auto cursor-pointer hover:scale-110 transition-transform"
          />
          <button
            onClick={onClose}
            className="text-4xl leading-none text-white/70 hover:text-white transition-colors"
          >
            ×
          </button>
        </div>

        {/* Content - Auto height, no forced scroll on mobile */}
        <div className="overflow-y-auto custom-scroll px-5 sm:px-8 md:px-12 py-8">
          <h2 className="text-2xl sm:text-3xl font-semibold text-center mb-2 tracking-wide">
            Sign up / Login
          </h2>
          <p className="text-center text-purple-300 text-base sm:text-base mb-8">
            Choose your role to continue
          </p>

          {/* ─── ROLE SELECTION ─── */}
          {step === "roles" && (
            <div className="grid gap-5 px-2 max-w-md mx-auto">
              <button
                onClick={() => setStep("customer")}
                className="bg-white text-purple-950 font-semibold py-5 rounded-2xl hover:bg-purple-100 transition-all text-lg shadow-lg active:scale-95"
              >
                Customer — Sign Up / Login
              </button>
              <button
                onClick={() => setStep("owner")}
                className="bg-white text-purple-950 font-semibold py-5 rounded-2xl hover:bg-purple-100 transition-all text-lg shadow-lg active:scale-95"
              >
                Salon Owner — Sign Up / Login
              </button>
            </div>
          )}

          {/* ─── CUSTOMER FLOW ─── */}
          {step === "customer" && (
            <div className="space-y-5 max-w-md mx-auto">
              <h3 className="text-xl font-medium text-center">Customer</h3>

              <div className="space-y-1.5">
                <label className="block text-sm text-purple-200">Full Name</label>
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value.replace(/[^a-zA-Z ]/g, ""))}
                  placeholder="Nilesh Pulate"
                  className="w-full px-3.5 py-2 bg-purple-800/40 border border-purple-700/60 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-500/30"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm text-purple-200">Email (optional)</label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2 bg-purple-800/40 border border-purple-700/60 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-500/30"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm text-purple-200">Mobile (start with 91)</label>
                <input
                  value={mobile}
                  onChange={(e) => {
                    let val = e.target.value.replace(/\D/g, "");
                    if (val.length > 12) val = val.slice(0, 12);
                    setMobile(val);
                  }}
                  placeholder="8767542209"
                  className="w-full px-3.5 py-2 bg-purple-800/40 border border-purple-700/60 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-500/30"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-4 mt-8">
                <button
                  onClick={sendOtp}
                  disabled={loading}
                  className="flex-1 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-semibold py-3.5 rounded-xl shadow-lg transition-all disabled:opacity-60 active:scale-95"
                >
                  {loading ? "Sending..." : "Send OTP"}
                </button>
                <button
                  onClick={onClose}
                  className="flex-1 border border-white/60 text-white font-medium py-3.5 rounded-xl hover:bg-white/10 transition-colors"
                >
                  Back
                </button>
              </div>
            </div>
          )}

          {step === "customer-verify" && (
            <div className="space-y-6 max-w-md mx-auto">
              <p className="text-center text-purple-200">
                OTP sent to +91-{mobile.slice(2)} (dev: <strong>{devOtp}</strong>)
              </p>
              <input
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter OTP"
                className="w-full px-6 py-5 bg-purple-800/50 border border-purple-600 rounded-2xl text-center text-3xl tracking-[0.5em] text-white focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-500/40"
                maxLength={6}
              />
              <div className="flex gap-4">
                <button
                  onClick={verifyOtp}
                  disabled={loading}
                  className="flex-1 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-semibold py-3.5 rounded-xl shadow-lg transition-all disabled:opacity-60"
                >
                  {loading ? "Verifying..." : "Verify & Continue"}
                </button>
                <button
                  onClick={() => setStep("customer")}
                  className="flex-1 border border-white/60 text-white font-medium py-3.5 rounded-xl hover:bg-white/10 transition-colors"
                >
                  Back
                </button>
              </div>
            </div>
          )}

          {/* ─── SALON ENTRY ─── */}
          {step === "salon" && (
            <div className="space-y-6 max-w-md mx-auto">
              <h3 className="text-xl font-medium text-center">Enter Salon ID or Scan QR</h3>

              <input
                value={salonId}
                onChange={(e) => setSalonId(e.target.value)}
                placeholder="SALON-12345"
                className="w-full px-4 py-3.5 bg-purple-800/40 border border-purple-700/60 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-500/30"
              />

              <p className="text-center text-purple-300/90">Or scan QR code</p>

              {!showScanner ? (
                <button
                  onClick={startQrScanner}
                  className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-semibold py-4 rounded-xl shadow-lg transition-all active:scale-95"
                >
                  📷 Scan QR Code
                </button>
              ) : (
                <div className="text-center space-y-4">
                  <div
                    id="qr-reader"
                    className="mx-auto w-64 h-64 sm:w-72 sm:h-72 rounded-xl overflow-hidden border-4 border-purple-600 shadow-2xl bg-black"
                  />
                  <button
                    onClick={() => window.location.reload()}
                    className="bg-red-600/80 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-medium transition-colors"
                  >
                    ✖ Close Camera
                  </button>
                </div>
              )}

              <button
                onClick={enterSalon}
                disabled={loading}
                className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-semibold py-4 rounded-xl shadow-lg transition-all disabled:opacity-60 mt-4 active:scale-95"
              >
                Go to Dashboard
              </button>
            </div>
          )}

          {/* ─── OWNER FLOW ─── */}
          {step === "owner" && (
            <div className="space-y-6 max-w-md mx-auto">
              <h3 className="text-xl font-medium text-center">Salon Owner</h3>

              {showOwnerLogin ? (
                <div className="space-y-5">
                  <div className="space-y-1.5">
                    <label className="block text-sm text-purple-200">Salon ID or Email</label>
                    <input
                      id="owner_identifier"
                      placeholder="SALON-12345 or name@salon.com"
                      className="w-full px-4 py-3.5 bg-purple-800/40 border border-purple-700/60 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-500/30"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm text-purple-200">Password</label>
                    <input
                      id="owner_password"
                      type="password"
                      placeholder="Password"
                      className="w-full px-4 py-3.5 bg-purple-800/40 border border-purple-700/60 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-500/30"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <button
                      onClick={() =>
                        ownerLogin(
                          document.getElementById("owner_identifier").value.trim(),
                          document.getElementById("owner_password").value.trim()
                        )
                      }
                      disabled={loading}
                      className="flex-1 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-semibold py-3.5 rounded-xl shadow-lg transition-all disabled:opacity-60 active:scale-95"
                    >
                      Login
                    </button>
                    <button
                      onClick={onClose}
                      className="flex-1 border border-white/60 text-white font-medium py-3.5 rounded-xl hover:bg-white/10 transition-colors"
                    >
                      Back
                    </button>
                  </div>

                  <p className="text-center text-sm text-purple-300/90">
                    Not registered?{" "}
                    <button
                      onClick={() => setShowOwnerLogin(false)}
                      className="text-amber-400 font-semibold hover:text-amber-300 underline"
                    >
                      Register here
                    </button>
                  </p>
                </div>
              ) : (
                <form onSubmit={submitOwner} className="space-y-5">
                  <h3 className="text-xl font-medium text-center">Register New Salon</h3>

                  {[
                    { key: "owner_name", ph: "Owner name" },
                    { key: "salon_name", ph: "Salon name" },
                    { key: "email", ph: "Business email" },
                    {
                      key: "mobile",
                      ph: "91XXXXXXXXXX",
                      onChange: (e) => {
                        let val = e.target.value.replace(/\D/g, "");
                        if (!val.startsWith("91")) val = "91" + val;
                        if (val.length > 12) val = val.slice(0, 12);
                        setOwnerForm((prev) => ({ ...prev, mobile: val }));
                      },
                    },
                    {
                      key: "password",
                      ph: "Password (5–10 chars)",
                      type: "password",
                      maxLength: 10,
                    },
                    { key: "address", ph: "Address" },
                  ].map(({ key, ph, type = "text", maxLength, onChange }) => (
                    <input
                      key={key}
                      type={type}
                      maxLength={maxLength}
                      value={ownerForm[key]}
                      onChange={
                        onChange ||
                        ((e) => setOwnerForm((prev) => ({ ...prev, [key]: e.target.value })))
                      }
                      placeholder={ph}
                      className="w-full px-4 py-3.5 bg-purple-800/40 border border-purple-700/60 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-500/30"
                    />
                  ))}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-semibold py-4 rounded-xl shadow-lg transition-all disabled:opacity-60 mt-4 active:scale-95"
                  >
                    {loading ? "Submitting..." : "Submit & Wait Approval"}
                  </button>

                  <p className="text-center text-sm text-purple-300/90">
                    Already have account?{" "}
                    <button
                      type="button"
                      onClick={() => setShowOwnerLogin(true)}
                      className="text-amber-400 font-semibold hover:text-amber-300 underline"
                    >
                      Login here
                    </button>
                  </p>

                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full border border-white/60 text-white font-medium py-3.5 rounded-xl hover:bg-white/10 transition-colors mt-3"
                  >
                    Back
                  </button>
                </form>
              )}
            </div>
          )}

          {/* ─── DISTRIBUTOR FLOW ─── */}
          {!["roles", "customer", "customer-verify", "salon", "owner"].includes(step) && (
            <div className="space-y-6 max-w-md mx-auto">
              <h3 className="text-xl font-medium text-center">Distributor</h3>

              <div className="flex flex-wrap gap-3 justify-center">
                <button
                  onClick={() => setDistMode("login")}
                  className={`px-6 py-2.5 rounded-lg font-medium transition-colors ${distMode === "login"
                      ? "bg-amber-600 text-white"
                      : "bg-purple-800/50 text-purple-200 hover:bg-purple-700/60"
                    }`}
                >
                  Login
                </button>
                <button
                  onClick={() => setDistMode("register")}
                  className={`px-6 py-2.5 rounded-lg font-medium transition-colors ${distMode === "register"
                      ? "bg-amber-600 text-white"
                      : "bg-purple-800/50 text-purple-200 hover:bg-purple-700/60"
                    }`}
                >
                  Register
                </button>
                <button
                  onClick={() => setStep("roles")}
                  className="px-6 py-2.5 bg-purple-800/50 text-purple-200 rounded-lg font-medium hover:bg-purple-700/60 transition-colors"
                >
                  Back
                </button>
              </div>

              {distMode === "register" ? (
                <form onSubmit={distributorRegister} className="space-y-4">
                  {["name", "email", "mobile", "address", "password"].map((key) => (
                    <input
                      key={key}
                      type={key === "password" ? "password" : "text"}
                      placeholder={key.charAt(0).toUpperCase() + key.slice(1)}
                      value={distForm[key]}
                      onChange={(e) =>
                        setDistForm((prev) => ({ ...prev, [key]: e.target.value }))
                      }
                      className="w-full px-4 py-3.5 bg-purple-800/40 border border-purple-700/60 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-500/30"
                    />
                  ))}
                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-semibold py-3.5 rounded-xl shadow-lg transition-all active:scale-95"
                  >
                    Register
                  </button>
                </form>
              ) : (
                <form onSubmit={distributorLogin} className="space-y-4">
                  <input
                    placeholder="Email"
                    value={distForm.email}
                    onChange={(e) => setDistForm((p) => ({ ...p, email: e.target.value }))}
                    className="w-full px-4 py-3.5 bg-purple-800/40 border border-purple-700/60 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-500/30"
                  />
                  <input
                    type="password"
                    placeholder="Password"
                    value={distForm.password}
                    onChange={(e) => setDistForm((p) => ({ ...p, password: e.target.value }))}
                    className="w-full px-4 py-3.5 bg-purple-800/40 border border-purple-700/60 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-500/30"
                  />
                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-semibold py-3.5 rounded-xl shadow-lg transition-all active:scale-95"
                  >
                    Login
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}