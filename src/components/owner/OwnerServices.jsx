import React, { useEffect, useRef, useState } from "react";
import { toast } from 'react-toastify';

export default function OwnerServices({ salonId }) {
  const [state, setState] = useState({
    services: [],
    loading: true,
    editing: null,
    name: "",
    duration: 30,
    price: 100,
    category: "Women",
    imageFile: null,
    imagePreview: "",
    active: true,
    selectedCategory: "Women",
    cameraOn: false,
    capturing: false,
    facingMode: "user",
    cameraError: "",
  });

  const token = localStorage.getItem("ownerToken");
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const CATEGORIES = ["Women", "Men", "Kids"];
  const TOP_25_SERVICES = [
    "Haircut", "Hair Trim", "Hair Wash", "Blow Dry", "Hair Styling",
    "Hair Coloring", "Hair Highlights", "Hair Smoothening", "Hair Straightening",
    "Hair Keratin Treatment", "Hair Spa", "Scalp Treatment", "Beard Trim",
    "Shaving", "Facial", "Cleanup", "Manicure", "Pedicure", "Waxing",
    "Threading", "Eyebrow Shaping", "Bridal Makeup", "Party Makeup",
    "Head Massage", "Full Body Massage",
  ];

  useEffect(() => {
    loadServices();
    return () => stopCamera();
  }, [salonId]);

  const loadServices = async () => {
    if (!salonId) {
      setState((prev) => ({ ...prev, loading: false }));
      return;
    }

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/services/${encodeURIComponent(salonId)}`,
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );

      if (!res.ok) {
        setState((prev) => ({ ...prev, services: [], loading: false }));
        return;
      }

      const d = await res.json();
      if (d.ok) {
        setState((prev) => ({ ...prev, services: d.services || [], loading: false }));
      }
    } catch (e) {
      console.error("Owner services load error:", e);
      toast.error("Failed to load services");
      setState((prev) => ({ ...prev, services: [], loading: false }));
    }
  };

  const resizeFileToDataURL = (file, maxWidth = 900, quality = 0.75) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxWidth / img.width);
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", quality));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const startCamera = async () => {
    setState((prev) => ({ ...prev, cameraError: "" }));
    try {
      const constraints = { video: { facingMode: state.facingMode }, audio: false };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setState((prev) => ({ ...prev, cameraOn: true }));
      toast.info("Camera opened");
    } catch (err) {
      console.error(err);
      setState((prev) => ({
        ...prev,
        cameraError: "Unable to access camera. Please check permissions.",
        cameraOn: false,
      }));
      toast.error("Camera access denied");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setState((prev) => ({ ...prev, cameraOn: false }));
  };

  const captureFromCamera = () => {
    if (!videoRef.current) return;

    const canvas = canvasRef.current || document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(videoRef.current, 0, 0);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    setState((prev) => ({
      ...prev,
      imagePreview: dataUrl,
      imageFile: null,
      capturing: true,
    }));
    toast.success("Photo captured");
  };

  const onFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setState((prev) => ({
      ...prev,
      imageFile: file,
      imagePreview: URL.createObjectURL(file),
    }));

    if (state.cameraOn) stopCamera();
    toast.info("Image selected");
  };

  const removePreviewImage = () => {
    setState((prev) => ({
      ...prev,
      imagePreview: "",
      imageFile: null,
      capturing: false,
    }));
    toast.info("Image removed");
  };

  const startEdit = (svc) => {
    setState((prev) => ({
      ...prev,
      editing: svc,
      name: svc.name || "",
      duration: svc.duration || 30,
      price: svc.price || 0,
      category: CATEGORIES.includes(svc.category) ? svc.category : "Women",
      active: svc.active !== false,
      imagePreview: svc.image || "",
      imageFile: null,
    }));
    window.scrollTo({ top: 0, behavior: "smooth" });
    toast.info("Editing service");
  };

  const handleAddOrUpdate = async (e) => {
    e.preventDefault();

    if (!state.name.trim()) {
      toast.error("Service name is required");
      return;
    }

    let imageData = state.editing?.image || "";

    if (state.imageFile) {
      try {
        imageData = await resizeFileToDataURL(state.imageFile, 900, 0.75);
      } catch (err) {
        toast.error("Failed to process image");
        return;
      }
    } else if (state.imagePreview && state.imagePreview.startsWith("data:")) {
      imageData = state.imagePreview;
    }

    const body = {
      name: state.name.trim(),
      duration: Number(state.duration),
      price: Number(state.price),
      category: state.category,
      image: imageData,
      active: state.active,
    };

    try {
      let res, data;

      if (state.editing) {
        res = await fetch(
          `${import.meta.env.VITE_API_URL}/api/services/update/${state.editing.id}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: token ? `Bearer ${token}` : "",
            },
            body: JSON.stringify(body),
          }
        );
        data = await res.json();

        if (!res.ok) {
          toast.error(data.error || "Failed to update service");
          return;
        }

        setState((prev) => ({
          ...prev,
          services: prev.services.map((s) =>
            s.id === data.service.id ? data.service : s
          ),
          editing: null,
          name: "",
          duration: 30,
          price: 100,
          category: "Women",
          imageFile: null,
          imagePreview: "",
          active: true,
        }));

        toast.success("Service updated successfully ✅");
      } else {
        res = await fetch(`${import.meta.env.VITE_API_URL}/api/services/add`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: token ? `Bearer ${token}` : "",
          },
          body: JSON.stringify(body),
        });
        data = await res.json();

        if (!res.ok) {
          toast.error(data.error || "Failed to add service");
          return;
        }

        setState((prev) => ({
          ...prev,
          services: [data.service, ...prev.services],
          name: "",
          duration: 30,
          price: 100,
          category: "Women",
          imageFile: null,
          imagePreview: "",
          active: true,
          editing: null,
        }));

        toast.success("New service added successfully ✅");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error occurred");
    }
  };

  const toggleActive = async (svc) => {
    const newActive = !(svc.active !== false);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/services/update/${svc.id}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: token ? `Bearer ${token}` : "",
          },
          body: JSON.stringify({ active: newActive }),
        }
      );

      const d = await res.json();
      if (!res.ok) {
        toast.error(d.error || "Failed to update status");
        return;
      }

      setState((prev) => ({
        ...prev,
        services: prev.services.map((s) =>
          s.id === d.service.id ? d.service : s
        ),
      }));

      toast.success(`Service ${newActive ? "enabled" : "disabled"}`);
    } catch (e) {
      toast.error("Failed to update service status");
    }
  };

  const deleteService = async (id) => {
    if (!confirm("Are you sure you want to delete this service?")) return;

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/services/delete/${id}`,
        {
          method: "POST",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );

      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        toast.error(d.error || "Failed to delete service");
        return;
      }

      setState((prev) => ({
        ...prev,
        services: prev.services.filter((s) => s.id !== id),
      }));

      toast.success("Service deleted successfully");
    } catch (e) {
      toast.error("Network error while deleting service");
    }
  };

  const visibleServices = state.services.filter(
    (s) => (s.category || "Other") === state.selectedCategory
  );

  return (
    <section className="min-h-screen rounded-2xl  bg-gradient-to-b from-[#371238] to-[#2a0d2b] text-gray-100 px-4 py-8 md:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-10">
          <h2 className="text-3xl font-bold text-white">Manage Services</h2>
          <div className="text-purple-400 text-sm">
            {visibleServices.length} services in {state.selectedCategory}
          </div>
        </div>

        {/* Add / Edit Form */}
        <form
          onSubmit={handleAddOrUpdate}
          className="bg-[#2a0d2b] border border-purple-700/50 rounded-3xl p-8 mb-12 shadow-xl"
        >
          <h3 className="text-xl font-semibold text-white mb-6">
            {state.editing ? "Edit Service" : "Add New Service"}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Service Name */}
            <div className="md:col-span-2">
              <label className="block text-purple-300 mb-2">Service Name</label>
              <select
                value={state.name}
                onChange={(e) => setState((p) => ({ ...p, name: e.target.value }))}
                className="w-full bg-[#371238] border border-purple-600 rounded-2xl px-4 py-3 text-white focus:outline-none focus:border-[#FA891A]"
              >
                <option value="">Select popular service</option>
                {TOP_25_SERVICES.map((svc) => (
                  <option key={svc} value={svc}>{svc}</option>
                ))}
              </select>
              <input
                value={state.name}
                onChange={(e) => setState((p) => ({ ...p, name: e.target.value }))}
                placeholder="Or type custom service name"
                className="mt-3 w-full bg-[#371238] border border-purple-600 rounded-2xl px-4 py-3 text-white focus:outline-none focus:border-[#FA891A]"
              />
            </div>

            {/* Duration, Price, Category */}
            <div>
              <label className="block text-purple-300 mb-2">Duration (minutes)</label>
              <input
                type="number"
                value={state.duration}
                onChange={(e) => setState((p) => ({ ...p, duration: +e.target.value }))}
                className="w-full bg-[#371238] border border-purple-600 rounded-2xl px-4 py-3 text-white focus:outline-none focus:border-[#FA891A]"
              />
            </div>

            <div>
              <label className="block text-purple-300 mb-2">Price (₹)</label>
              <input
                type="number"
                value={state.price}
                onChange={(e) => setState((p) => ({ ...p, price: +e.target.value }))}
                className="w-full bg-[#371238] border border-purple-600 rounded-2xl px-4 py-3 text-white focus:outline-none focus:border-[#FA891A]"
              />
            </div>

            <div>
              <label className="block text-purple-300 mb-2">Category</label>
              <select
                value={state.category}
                onChange={(e) => setState((p) => ({ ...p, category: e.target.value }))}
                className="w-full bg-[#371238] border border-purple-600 rounded-2xl px-4 py-3 text-white focus:outline-none focus:border-[#FA891A]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Image Section */}
            <div className="md:col-span-2">
              <label className="block text-purple-300 mb-3">Service Image</label>
              
              <div className="flex flex-wrap gap-4">
                <label className="cursor-pointer bg-purple-800 hover:bg-purple-700 px-6 py-3 rounded-2xl text-sm transition-all">
                  Choose from Gallery
                  <input type="file" accept="image/*" onChange={onFileChange} className="hidden" />
                </label>

                <button
                  type="button"
                  onClick={state.cameraOn ? stopCamera : startCamera}
                  className="px-6 py-3 bg-purple-800 hover:bg-purple-700 rounded-2xl text-sm transition-all"
                >
                  {state.cameraOn ? "Close Camera" : "Open Camera"}
                </button>

                {state.cameraOn && (
                  <button
                    type="button"
                    onClick={captureFromCamera}
                    className="px-6 py-3 bg-[#FA891A] hover:bg-orange-500 text-black rounded-2xl text-sm font-medium transition-all"
                  >
                    Capture Photo
                  </button>
                )}
              </div>

              {/* Image Preview */}
              {state.imagePreview && (
                <div className="mt-6 relative w-64 h-48 rounded-2xl overflow-hidden border border-purple-600 shadow-md">
                  <img
                    src={state.imagePreview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={removePreviewImage}
                    className="absolute top-3 right-3 bg-red-600 hover:bg-red-700 text-white w-8 h-8 rounded-full flex items-center justify-center text-xl shadow-md"
                  >
                    ×
                  </button>
                </div>
              )}
            </div>

            {/* Active Checkbox */}
            <div className="md:col-span-2 flex items-center gap-3">
              <input
                type="checkbox"
                checked={state.active}
                onChange={(e) => setState((p) => ({ ...p, active: e.target.checked }))}
                className="w-5 h-5 accent-[#FA891A]"
              />
              <label className="text-purple-200">Service is active and visible to customers</label>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-4 mt-10">
            <button
              type="submit"
              className="flex-1 py-4 bg-[#FA891A] hover:bg-orange-500 text-black font-semibold rounded-2xl transition-all"
            >
              {state.editing ? "Update Service" : "Add New Service"}
            </button>

            {state.editing && (
              <button
                type="button"
                onClick={() => setState((p) => ({
                  ...p,
                  editing: null,
                  name: "",
                  duration: 30,
                  price: 100,
                  category: "Women",
                  imageFile: null,
                  imagePreview: "",
                  active: true,
                }))}
                className="flex-1 py-4 bg-purple-800 hover:bg-purple-700 rounded-2xl font-medium transition-all"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-3 mb-8">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setState((p) => ({ ...p, selectedCategory: cat }))}
              className={`px-8 py-3 rounded-2xl font-medium transition-all ${
                state.selectedCategory === cat
                  ? "bg-[#FA891A] text-black shadow-lg"
                  : "bg-purple-900/50 hover:bg-purple-800 text-purple-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <h3 className="text-2xl font-semibold text-white mb-6">
          {state.selectedCategory} Services ({visibleServices.length})
        </h3>

        {state.loading ? (
          <div className="text-center py-20 text-purple-400">Loading services...</div>
        ) : visibleServices.length === 0 ? (
          <div className="text-center py-20 text-purple-300">
            No {state.selectedCategory.toLowerCase()} services found.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleServices.map((s) => (
              <div
                key={s.id}
                className="bg-[#2a0d2b] border border-purple-700/40 rounded-3xl overflow-hidden hover:border-[#FA891A]/50 transition-all group"
              >
                <div className="h-48 bg-black relative">
                  {s.image ? (
                    <img
                      src={s.image}
                      alt={s.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-purple-900/30 text-6xl">
                      ✂️
                    </div>
                  )}
                </div>

                <div className="p-6">
                  <h4 className="font-semibold text-lg text-white mb-1">{s.name}</h4>
                  <p className="text-purple-300 text-sm">
                    {s.duration} mins • ₹{s.price}
                  </p>

                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={() => startEdit(s)}
                      className="flex-1 py-3 bg-purple-800 hover:bg-purple-700 rounded-2xl text-sm font-medium transition-all"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => toggleActive(s)}
                      className={`flex-1 py-3 rounded-2xl text-sm font-medium transition-all ${
                        s.active
                          ? "bg-red-600/80 hover:bg-red-600 text-white"
                          : "bg-emerald-600/80 hover:bg-emerald-600 text-white"
                      }`}
                    >
                      {s.active ? "Disable" : "Enable"}
                    </button>
                    <button
                      onClick={() => deleteService(s.id)}
                      className="flex-1 py-3 bg-purple-900 hover:bg-red-900/70 text-white rounded-2xl text-sm font-medium transition-all"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <canvas ref={canvasRef} className="hidden" />
      </div>
    </section>
  );
}