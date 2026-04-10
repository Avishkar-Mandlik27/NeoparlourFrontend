import React, { useState } from "react";

const API = import.meta.env.VITE_API_URL;

export default function OwnerResetPassword() {
  const [password, setPassword] = useState("");

  const token = new URLSearchParams(window.location.search).get("token");

  const handleReset = async () => {
    // ✅ validation
    if (!password) {
      alert("Enter new password");
      return;
    }

    if (!token) {
      alert("Invalid reset link");
      return;
    }

    try {
      const res = await fetch(`${API}/api/owner/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          newPassword: password,
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        console.error("Server error:", text);
        alert("Reset link is invalid or expired. Please request a new one.");
        return;
      }

      const data = await res.json();

      // ✅ success
     alert("Your password has been updated. Please login again.");

      /// ✅ leave page (go back)
window.history.back();

    } catch (err) {
      console.error(err);
      alert("Server error");
    }
  };

  return (
  <div style={{ padding: "20px" }}>
    <h2>Reset Password</h2>

    <form autoComplete="off">
      {/* FAKE FIELDS */}
      <input type="text" name="fake-user" style={{ display: "none" }} />
      <input type="password" name="fake-pass" style={{ display: "none" }} />

      <input
        type="password"
        name="new-unique-password"
        autoComplete="new-password"
        placeholder="New Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        style={{ display: "block", marginBottom: "10px", padding: "8px" }}
      />

      <button type="button" onClick={handleReset}>
        Reset Password
      </button>
    </form>
  </div>
);
}