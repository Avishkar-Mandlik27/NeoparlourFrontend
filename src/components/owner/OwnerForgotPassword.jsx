import React, { useState } from "react";

const API = import.meta.env.VITE_API_URL;

export default function OwnerForgotPassword() {
  const [salonId, setSalonId] = useState("");
  const [mobile, setMobile] = useState("");

  const handleSubmit = async () => {
    // ✅ validation
    if (!salonId || !mobile) {
      alert("Please enter Salon ID and Mobile");
      return;
    }

    try {
      const res = await fetch(`${API}/api/owner/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ salonId, mobile }),
      });

      if (!res.ok) {
        const text = await res.text();
        console.error("Server error:", text);
        alert("Invalid Salon ID or Mobile");
        return;
      }

      const data = await res.json();

      // ✅ user message
      alert("Reset link sent. Please check your WhatsApp.");
window.history.back();

    } catch (err) {
      console.error(err);
      alert("Server not reachable");
    }
  };

  return (
  <div style={{ padding: "20px" }}>
    <h2>Forgot Password</h2>

    <form autoComplete="off">
      {/* FAKE FIELDS TO BLOCK AUTO-FILL */}
      <input type="text" name="fake-user" style={{ display: "none" }} />
      <input type="password" name="fake-pass" style={{ display: "none" }} />

      <input
        type="text"
        name="unique-salon-id"
        autoComplete="off"
        placeholder="Enter Salon ID"
        value={salonId}
        onChange={(e) => setSalonId(e.target.value)}
        style={{ display: "block", marginBottom: "10px", padding: "8px" }}
      />

      <input
        type="text"
        name="unique-mobile"
        autoComplete="off"
        placeholder="Enter Mobile"
        value={mobile}
        onChange={(e) => setMobile(e.target.value)}
        style={{ display: "block", marginBottom: "10px", padding: "8px" }}
      />

      <button type="button" onClick={handleSubmit}>
        Send Reset Link
      </button>
    </form>
  </div>
);
}