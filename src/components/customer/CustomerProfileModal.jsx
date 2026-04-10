import React, { useEffect, useState } from 'react';

const backendBase = import.meta.env.VITE_API_URL;

export default function CustomerProfileModal({
  isOpen,
  onClose,
  customer,
  token,
}) {
  const [data, setData] = useState(null);
  const [activeSection, setActiveSection] = useState('profile'); // 'profile' or 'salon'
  const [form, setForm] = useState({
    full_name: "",
    profile_image: ""
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);

  // Fetch profile when modal opens
  useEffect(() => {
    if (!isOpen || !token) return;

    setLoading(true);
    fetch(`${backendBase}/api/profile`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(res => {
        setData(res);
        setForm({
          full_name: res.full_name || "",
          profile_image: res.profile_image || ""
        });
        setPreviewImage(res.profile_image || null);
      })
      .catch(err => console.error("Profile fetch error:", err))
      .finally(() => setLoading(false));
  }, [isOpen, token]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Handle Base64 Image Upload
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result;
      setForm({ ...form, profile_image: base64String });
      setPreviewImage(base64String);
    };
    reader.readAsDataURL(file);
  };

  const handleUpdate = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${backendBase}/api/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });

      if (res.ok) {
        alert("Profile Updated Successfully ✅");

        const updatedCustomer = JSON.parse(localStorage.getItem("customer")) || {};
        updatedCustomer.full_name = form.full_name;
        updatedCustomer.profile_image = form.profile_image;
        localStorage.setItem("customer", JSON.stringify(updatedCustomer));

        onClose();
        window.location.reload();
      } else {
        alert("Failed to update profile");
      }
    } catch (err) {
      console.error("Update failed:", err);
      alert("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 rounded-2xl z-[1100] flex items-center justify-center bg-black/80 p-4">
      <div className="bg-[#2a0d2b] border border-purple-700/50 rounded-3xl w-full max-w-md mx-auto overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-purple-700/30 flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-white">Profile</h2>
          <button
            onClick={onClose}
            className="text-3xl text-purple-300 hover:text-white transition-colors"
          >
            ×
          </button>
        </div>

        {/* Tab Buttons */}
        <div className="flex border-b border-purple-700/30">
          <button
            onClick={() => setActiveSection('profile')}
            className={`flex-1 py-4 text-sm font-medium transition-all ${
              activeSection === 'profile' 
                ? 'text-white border-b-2 border-[#FA891A]' 
                : 'text-purple-300 hover:text-white'
            }`}
          >
            My Profile
          </button>
          <button
            onClick={() => setActiveSection('salon')}
            className={`flex-1 py-4 text-sm font-medium transition-all ${
              activeSection === 'salon' 
                ? 'text-white border-b-2 border-[#FA891A]' 
                : 'text-purple-300 hover:text-white'
            }`}
          >
            Salon Details
          </button>
        </div>

        <div className="p-6 space-y-6">
          {loading ? (
            <div className="text-center py-12 text-purple-300">Loading...</div>
          ) : activeSection === 'profile' ? (
            /* ==================== MY PROFILE SECTION ==================== */
            <div className="space-y-6">
              {/* Profile Picture */}
              <div className="flex flex-col items-center">
                <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-purple-600 bg-purple-900">
                  {previewImage ? (
                    <img
                      src={previewImage}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-6xl bg-purple-800">
                      👤
                    </div>
                  )}
                </div>

                <label className="mt-4 cursor-pointer text-sm bg-purple-800 hover:bg-purple-700 text-white px-5 py-2 rounded-2xl transition-all">
                  Upload Photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-sm text-purple-300 mb-2">Full Name</label>
                <input
                  type="text"
                  name="full_name"
                  value={form.full_name}
                  onChange={handleChange}
                  className="w-full bg-[#371238] border border-purple-700 rounded-2xl px-4 py-3 text-white focus:outline-none focus:border-[#FA891A]"
                />
              </div>

              {/* Mobile */}
              <div>
                <label className="block text-sm text-purple-300 mb-2">Mobile Number</label>
                <input
                  type="text"
                  value={data?.mobile || ""}
                  disabled
                  className="w-full bg-[#371238]/70 border border-purple-700/30 rounded-2xl px-4 py-3 text-purple-400"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  onClick={onClose}
                  className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 rounded-2xl text-white font-medium transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdate}
                  disabled={saving}
                  className="flex-1 py-3 bg-[#FA891A] hover:bg-orange-500 disabled:opacity-70 text-black font-semibold rounded-2xl transition-all"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          ) : (
            /* ==================== SALON DETAILS SECTION (Simple & Attractive) ==================== */
            <div className="space-y-5">
              <div className="text-center">
                <div className="text-4xl mb-2">💇‍♂️</div>
                <h3 className="text-xl font-semibold text-white">{data?.salon_name || "Salon"}</h3>
                <p className="text-purple-400 font-mono text-sm mt-1">{data?.salon_id}</p>
              </div>

              {/* Operating Hours */}
              <div className="bg-[#371238] rounded-2xl p-5 border border-purple-700/30">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-xl">🕒</span>
                  <p className="font-medium text-white">Operating Hours</p>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-purple-300">Opening Time</span>
                    <span className="text-white font-medium">{data?.open_time || "—"}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-purple-300">Closing Time</span>
                    <span className="text-white font-medium">{data?.close_time || "—"}</span>
                  </div>
                </div>
              </div>

              {/* Holidays */}
              <div className="bg-[#371238] rounded-2xl p-5 border border-purple-700/30">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xl">📅</span>
                  <p className="font-medium text-white">Holidays</p>
                </div>
                <p className="text-purple-200">
                  {data?.holidays?.length 
                    ? data.holidays.join(", ") 
                    : "No holidays declared"}
                </p>
              </div>

              <p className="text-center text-xs text-purple-400 pt-2">
                Managed by salon owner
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}