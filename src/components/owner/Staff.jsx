import React, { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function Staff({ salonId, token }) {
  const [state, setState] = useState({
    staff: [],
    editing: null,
    form: {
      name: "",
      specialty: "",
      rating: 5,
      image: "",
      busy: false,
      phone: "",
    },
  });

  const effectiveToken = token || localStorage.getItem("ownerToken") || "";
  const authHeader = effectiveToken ? { Authorization: `Bearer ${effectiveToken}` } : {};

  // Load staff
  useEffect(() => {
    async function loadStaff() {
      if (!salonId) return;
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/api/staff/${encodeURIComponent(salonId)}`
        );
        const d = await res.json();
        if (d.ok) {
          setState((prev) => ({ ...prev, staff: d.staff || [] }));
        }
      } catch (e) {
        console.error(e);
        setState((prev) => ({ ...prev, staff: [] }));
      }
    }
    loadStaff();
  }, [salonId]);

  const startAddNew = () => {
    setState((prev) => ({
      ...prev,
      editing: "new",
      form: { name: "", specialty: "", rating: 5, image: "", busy: false, phone: "" },
    }));
  };

  const startEdit = (staffMember) => {
    setState((prev) => ({
      ...prev,
      editing: staffMember.id,
      form: {
        name: staffMember.name || "",
        specialty: staffMember.specialty || "",
        rating: staffMember.rating || 5,
        image: staffMember.image || "",
        busy: staffMember.busy || false,
        phone: staffMember.phone || "",
      },
    }));
  };

  const closeForm = () => {
    setState((prev) => ({ ...prev, editing: null }));
  };

  const saveChanges = async () => {
    if (!state.form.name.trim()) {
      toast.error("Full name is required");
      return;
    }
    if (!/^91\d{10}$/.test(state.form.phone)) {
      toast.error("Phone must be in format: 91XXXXXXXXXX");
      return;
    }

    const isNew = state.editing === "new";
    const loadingToast = toast.loading(isNew ? "Adding staff..." : "Updating staff...");

    try {
      let res, data;
      const url = isNew 
        ? `${import.meta.env.VITE_API_URL}/api/staff/add` 
        : `${import.meta.env.VITE_API_URL}/api/staff/update/${state.editing}`;

      res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeader },
        body: JSON.stringify(isNew ? { ...state.form, salonId } : state.form),
      });

      data = await res.json();

      if (!res.ok) throw new Error(data.error || "Operation failed");

      if (isNew) {
        setState((prev) => ({
          ...prev,
          staff: [data.staff, ...prev.staff],
          editing: null,
        }));
        toast.success("Staff member added successfully", { id: loadingToast });
      } else {
        setState((prev) => ({
          ...prev,
          staff: prev.staff.map((s) => (s.id === state.editing ? data.staff : s)),
          editing: null,
        }));
        toast.success("Staff member updated successfully", { id: loadingToast });
      }
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Something went wrong", { id: loadingToast });
    }
  };

  const cancelEdit = () => {
    setState((prev) => ({ ...prev, editing: null }));
  };

  const removeStaff = async (id) => {
    if (!window.confirm("Delete this staff member?")) return;

    const loadingToast = toast.loading("Deleting...");

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/staff/delete/${id}`,
        { method: "POST", headers: { ...authHeader } }
      );

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to delete");
      }

      setState((prev) => ({
        ...prev,
        staff: prev.staff.filter((s) => s.id !== id),
      }));

      toast.success("Staff member deleted", { id: loadingToast });
    } catch (err) {
      toast.error(err.message || "Failed to delete", { id: loadingToast });
    }
  };

  const toggleBusy = async (id) => {
    const target = state.staff.find((s) => s.id === id);
    if (!target) return;

    const newBusy = !target.busy;

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/staff/update/${id}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", ...authHeader },
          body: JSON.stringify({ busy: newBusy }),
        }
      );
      const d = await res.json();

      if (!res.ok) throw new Error(d.error || "Failed to update");

      setState((prev) => ({
        ...prev,
        staff: prev.staff.map((s) => (s.id === id ? d.staff : s)),
      }));

      toast.success(`Staff marked as ${newBusy ? "Busy" : "Available"}`);
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  return (
    <>
      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="dark"
      />

      <section className="min-h-screen rounded-2xl  bg-gradient-to-b from-[#371238] to-[#2a0d2b] text-gray-100 px-4 py-8 md:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-10 gap-4">
            <div>
              <h2 className="text-4xl font-bold text-white tracking-tight">Staff Management</h2>
              <p className="text-purple-400 mt-2 text-lg">Manage your salon team</p>
            </div>

            <button
              onClick={state.editing ? closeForm : startAddNew}
              className={`flex items-center gap-3 px-8 py-3.5 font-semibold rounded-2xl shadow-lg transition-all duration-300 hover:scale-105 active:scale-95 ${
                state.editing 
                  ? "bg-red-600/80 hover:bg-red-700 text-white" 
                  : "bg-violet-600 hover:bg-violet-700 text-white"
              }`}
            >
              <span className="text-xl">
                {state.editing ? "✕" : "+"}
              </span>
              {state.editing ? "Close Form" : "Add New Staff"}
            </button>
          </div>

          {/* Add/Edit Form */}
          {state.editing && (
            <div className="bg-white/5 backdrop-blur-2xl border border-purple-500/20 rounded-3xl p-8 mb-12 shadow-xl">
              <h3 className="text-2xl font-semibold text-white mb-8">
                {state.editing === "new" ? "Add New Staff Member" : "Edit Staff Member"}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-purple-300 mb-2 font-medium">Full Name *</label>
                  <input
                    value={state.form.name}
                    onChange={(e) => setState((p) => ({ ...p, form: { ...p.form, name: e.target.value } }))}
                    className="w-full bg-white/10 border border-purple-400/30 focus:border-violet-400 text-white rounded-2xl px-5 py-3.5 focus:outline-none transition-all"
                    placeholder="Enter full name"
                  />
                </div>

                <div>
                  <label className="block text-purple-300 mb-2 font-medium">Specialty</label>
                  <input
                    value={state.form.specialty}
                    onChange={(e) => setState((p) => ({ ...p, form: { ...p.form, specialty: e.target.value } }))}
                    className="w-full bg-white/10 border border-purple-400/30 focus:border-violet-400 text-white rounded-2xl px-5 py-3.5 focus:outline-none transition-all"
                    placeholder="Hair Styling, Makeup, etc."
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-purple-300 mb-2 font-medium">
                    Phone Number <span className="text-xs">(91XXXXXXXXXX)</span>
                  </label>
                  <input
                    value={state.form.phone}
                    onChange={(e) => setState((p) => ({ ...p, form: { ...p.form, phone: e.target.value } }))}
                    className="w-full bg-white/10 border border-purple-400/30 focus:border-violet-400 text-white rounded-2xl px-5 py-3.5 focus:outline-none transition-all font-mono"
                    placeholder="91XXXXXXXXXX"
                    maxLength={12}
                  />
                </div>
              </div>

              <div className="flex gap-4 mt-10">
                <button
                  onClick={saveChanges}
                  className="flex-1 md:flex-none px-10 py-3.5 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-2xl transition-all duration-300"
                >
                  {state.editing === "new" ? "Add Staff" : "Save Changes"}
                </button>
                <button
                  onClick={cancelEdit}
                  className="flex-1 md:flex-none px-10 py-3.5 bg-white/10 hover:bg-white/15 border border-white/20 text-white font-medium rounded-2xl transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Staff Grid */}
          {state.staff.length === 0 ? (
            <div className="text-center py-20">
              <div className="mx-auto w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-6 text-6xl opacity-75">
                👥
              </div>
              <h3 className="text-2xl text-white font-medium">No staff members yet</h3>
              <p className="text-purple-400 mt-2">Add team members to get started</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {state.staff.map((s) => (
                <div
                  key={s.id}
                  className="group bg-white/5 backdrop-blur-2xl border border-purple-500/20 hover:border-purple-400/40 rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="flex gap-5 mb-6">
                    <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gradient-to-br from-purple-950 to-[#2a0d2b] border border-purple-500/30 flex-shrink-0">
                      {s.image ? (
                        <img src={s.image} alt={s.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-5xl">👤</div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 pt-1">
                      <h4 className="font-semibold text-xl text-white truncate">{s.name}</h4>
                      <p className="text-purple-400 text-sm mt-1">{s.specialty || "Staff"}</p>
                      <p className="text-purple-300 text-sm mt-3 font-mono">📱 {s.phone || "—"}</p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    <button
                      onClick={() => toggleBusy(s.id)}
                      className={`w-full py-3.5 rounded-2xl font-medium text-sm transition-all ${
                        s.busy
                          ? "bg-rose-600/80 hover:bg-rose-700 text-white"
                          : "bg-emerald-600/80 hover:bg-emerald-700 text-white"
                      }`}
                    >
                      {s.busy ? "🔴 Mark as Free" : "🟢 Mark as Busy"}
                    </button>

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => startEdit(s)}
                        className="py-3 bg-white/10 hover:bg-white/20 border border-white/30 text-white font-medium rounded-2xl transition-all text-sm"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => removeStaff(s.id)}
                        className="py-3 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 hover:text-red-300 font-medium rounded-2xl transition-all text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}