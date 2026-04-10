import React, { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const backendBase = import.meta.env.VITE_API_URL;

export default function OwnerInventory({ salonId: propSalonId, token: propToken }) {
  const [state, setState] = useState({
    items: [],
    loading: true,
    error: "",
    filterCategory: "All",
    assignModal: null,
    staffList: [],
    selectedStaff: [],
    usageList: [],
    editAssignModal: null,
    assignForm: { startDate: "", staffUsage: 0, customerUsage: 0 },
    editAssignForm: { endDate: "", staffUsage: 0, customerUsage: 0 },
    form: {
      name: "",
      category: "Products",
      qty: 0,
      reorderLevel: 5,
      cost: 0,
      supplier: "",
      barcode: "",
      notes: "",
      active: true,
    },
    saving: false,
  });

  const salonId =
    propSalonId ||
    (() => {
      try {
        return JSON.parse(localStorage.getItem("owner") || "null")?.salonId || "";
      } catch {
        return "";
      }
    })();

  const token = propToken || localStorage.getItem("ownerToken") || "";

  async function safeJson(res) {
    const ct = res.headers.get("content-type") || "";
    if (ct.includes("application/json")) return res.json();
    const text = await res.text().catch(() => "");
    throw new Error(text || `Unexpected response ${res.status}`);
  }

  // Load usage history
  useEffect(() => {
    if (!salonId) return;
    async function loadUsage() {
      try {
        const res = await fetch(`${backendBase}/api/usage/${salonId}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const d = await safeJson(res);
        if (d.ok) {
          setState((prev) => ({ ...prev, usageList: d.usage || [] }));
        }
      } catch (e) {
        console.error("Usage load failed", e);
      }
    }
    loadUsage();
  }, [salonId, token]);

  // Load inventory items
  useEffect(() => {
    if (!salonId) return;
    async function loadItems() {
      setState((prev) => ({ ...prev, loading: true, error: "" }));
      try {
        const res = await fetch(`${backendBase}/api/owner/inventory/${encodeURIComponent(salonId)}`);
        if (!res.ok) throw new Error("Failed to load inventory");
        const d = await safeJson(res);
        setState((prev) => ({
          ...prev,
          items: Array.isArray(d.items) ? d.items : [],
          loading: false,
        }));
      } catch (e) {
        console.error(e);
        setState((prev) => ({ ...prev, error: "Failed to load inventory", loading: false }));
      }
    }
    loadItems();
  }, [salonId]);

  // Load staff list
  useEffect(() => {
    if (!salonId) return;
    async function loadStaff() {
      try {
        const res = await fetch(`${backendBase}/api/owner/staff/${salonId}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const d = await safeJson(res);
        setState((prev) => ({ ...prev, staffList: d.staff || [] }));
      } catch (e) {
        console.error("Staff load failed", e);
      }
    }
    loadStaff();
  }, [salonId, token]);

  const addProduct = async (e) => {
    e.preventDefault();

    if (!state.form.name.trim()) {
      toast.error("Product name is required");
      return;
    }
    if (state.form.qty <= 0) {
      toast.error("Quantity must be greater than 0");
      return;
    }
    if (state.form.cost <= 0) {
      toast.error("Cost per unit must be greater than 0");
      return;
    }

    setState((prev) => ({ ...prev, saving: true }));

    try {
      const res = await fetch(`${backendBase}/api/owner/inventory/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ ...state.form, salonId }),
      });
      const d = await safeJson(res);

      toast.success("Item added successfully!");
      setState((prev) => ({
        ...prev,
        items: [d.item, ...prev.items],
        form: {
          name: "",
          category: "Products",
          qty: 0,
          reorderLevel: 5,
          cost: 0,
          supplier: "",
          barcode: "",
          notes: "",
          active: true,
        },
        saving: false,
      }));
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to add item");
      setState((prev) => ({ ...prev, saving: false }));
    }
  };

  const assignStaff = async (itemId) => {
    if (state.selectedStaff.length === 0 || !state.assignForm.startDate) {
      toast.error("Please select at least one staff and start date");
      return;
    }
    if (state.assignForm.staffUsage <= 0) {
      toast.error("Staff usage must be greater than 0");
      return;
    }

    const item = state.items.find((i) => i.id === itemId);
    if (!item) return toast.error("Item not found");

    if (state.assignForm.staffUsage > item.qty) {
      toast.error(`Not enough stock! Available: ${item.qty}`);
      return;
    }

    try {
      const res = await fetch(`${backendBase}/api/owner/inventory/assign/${itemId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          staffIds: state.selectedStaff,
          startDate: state.assignForm.startDate,
          staffUsage: Number(state.assignForm.staffUsage),
          customerUsage: Number(state.assignForm.customerUsage || 0),
        }),
      });

      const d = await safeJson(res);
      if (!d.ok) throw new Error(d.error || "Assignment failed");

      toast.success("Staff assigned successfully!");
      setState((prev) => ({
        ...prev,
        items: prev.items.map((p) => (p.id === itemId ? d.item : p)),
        assignModal: null,
        selectedStaff: [],
        assignForm: { startDate: "", staffUsage: 0, customerUsage: 0 },
      }));
    } catch (err) {
      toast.error(err.message || "Assignment failed");
    }
  };

  const updateAssignment = async (itemId, assignmentId) => {
    if (!state.editAssignForm.endDate) {
      toast.error("End date is required");
      return;
    }

    try {
      const res = await fetch(
        `${backendBase}/api/owner/inventory/assignment/update/${itemId}/${assignmentId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            endDate: state.editAssignForm.endDate,
            staffUsage: Number(state.editAssignForm.staffUsage),
            customerUsage: Number(state.editAssignForm.customerUsage || 0),
          }),
        }
      );

      const d = await safeJson(res);
      if (!d.ok) throw new Error(d.error || "Update failed");

      toast.success("Assignment updated successfully!");
      setState((prev) => ({
        ...prev,
        items: prev.items.map((p) => (p.id === itemId ? d.item : p)),
        editAssignModal: null,
      }));
    } catch (err) {
      toast.error(err.message || "Update failed");
    }
  };

  const removeItem = async (item) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;

    try {
      const res = await fetch(`${backendBase}/api/owner/inventory/delete/${item.id}`, {
        method: "POST",
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      });
      if (!res.ok) throw new Error("Delete failed");

      toast.success("Item deleted successfully!");
      setState((prev) => ({
        ...prev,
        items: prev.items.filter((x) => x.id !== item.id),
      }));
    } catch (err) {
      toast.error("Failed to delete item");
    }
  };

  const visibleItems = state.items.filter(
    (it) => state.filterCategory === "All" || it.category === state.filterCategory
  );

  return (
    <>
      <ToastContainer
        position="top-center"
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
              <h2 className="text-4xl font-bold text-white tracking-tight">Inventory Management</h2>
              <p className="text-purple-400 mt-2 text-lg">Track and manage your salon supplies efficiently</p>
            </div>
          </div>

          {state.error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-5 py-4 rounded-2xl mb-8">
              {state.error}
            </div>
          )}

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-3 mb-8">
            {["All", "Products", "Consumables", "Tools", "Other", "Usage"].map((cat) => (
              <button
                key={cat}
                onClick={() => setState((p) => ({ ...p, filterCategory: cat }))}
                className={`px-6 py-2.5 rounded-2xl text-sm font-medium transition-all ${
                  state.filterCategory === cat
                    ? "bg-violet-600 text-white shadow-lg shadow-violet-500/30"
                    : "bg-white/5 hover:bg-white/10 text-purple-300 border border-purple-500/20"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Add New Item Form */}
          {state.filterCategory !== "Usage" && (
            <form
              onSubmit={addProduct}
              className="bg-white/5 backdrop-blur-2xl border border-purple-500/20 rounded-3xl p-8 mb-12 shadow-xl"
            >
              <h3 className="text-2xl font-semibold text-white mb-6">Add New Inventory Item</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div>
                  <label className="block text-purple-300 mb-2 font-medium">Item Name *</label>
                  <input
                    placeholder="e.g. Keratin Shampoo 500ml"
                    value={state.form.name}
                    onChange={(e) =>
                      setState((p) => ({ ...p, form: { ...p.form, name: e.target.value } }))
                    }
                    className="w-full bg-white/10 border border-purple-400/30 focus:border-violet-400 text-white rounded-2xl px-5 py-3.5 focus:outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-purple-300 mb-2 font-medium">Category</label>
                  <select
                    value={state.form.category}
                    onChange={(e) =>
                      setState((p) => ({ ...p, form: { ...p.form, category: e.target.value } }))
                    }
                    className="w-full bg-white/10 border border-purple-400/30 focus:border-violet-400 text-white rounded-2xl px-5 py-3.5 focus:outline-none transition-all"
                  >
                    {["Products", "Consumables", "Tools", "Other"].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-purple-300 mb-2 font-medium">Quantity in Stock</label>
                  <input
                    type="number"
                    placeholder="50"
                    value={state.form.qty || ""}
                    onChange={(e) =>
                      setState((p) => ({
                        ...p,
                        form: { ...p.form, qty: e.target.value === "" ? 0 : Number(e.target.value) },
                      }))
                    }
                    className="w-full bg-white/10 border border-purple-400/30 focus:border-violet-400 text-white rounded-2xl px-5 py-3.5 focus:outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-purple-300 mb-2 font-medium">Cost per Unit (₹)</label>
                  <input
                    type="number"
                    placeholder="250"
                    value={state.form.cost || ""}
                    onChange={(e) =>
                      setState((p) => ({
                        ...p,
                        form: { ...p.form, cost: e.target.value === "" ? 0 : Number(e.target.value) },
                      }))
                    }
                    className="w-full bg-white/10 border border-purple-400/30 focus:border-violet-400 text-white rounded-2xl px-5 py-3.5 focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div className="mt-8 flex justify-end">
                <button
                  type="submit"
                  disabled={state.saving}
                  className="px-10 py-3.5 bg-violet-600 hover:bg-violet-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold rounded-2xl transition-all duration-300"
                >
                  {state.saving ? "Adding Item..." : "Add Item"}
                </button>
              </div>
            </form>
          )}

          {/* Main Content */}
          {state.filterCategory === "Usage" ? (
            <div>
              <h3 className="text-2xl font-semibold text-white mb-6">
                Usage History ({state.usageList.length})
              </h3>

              {state.usageList.length === 0 ? (
                <div className="text-center py-20 text-purple-400 bg-white/5 backdrop-blur-xl rounded-3xl p-12 border border-purple-500/20">
                  No usage records found yet
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {state.usageList.map((u) => (
                    <div
                      key={u.id}
                      className="bg-white/5 backdrop-blur-2xl border border-purple-500/20 rounded-3xl p-6 hover:border-purple-400/40 transition-all"
                    >
                      <div className="space-y-3 text-sm">
                        <div>
                          <span className="text-purple-400">Product:</span>{" "}
                          <span className="text-white font-medium">{u.product_name}</span>
                        </div>
                        <div>
                          <span className="text-purple-400">Customer:</span>{" "}
                          <span className="text-white">{u.customer_name}</span>
                        </div>
                        <div>
                          <span className="text-purple-400">Staff:</span>{" "}
                          <span className="text-white">{u.staff_name || "—"}</span>
                        </div>
                        <div>
                          <span className="text-purple-400">Quantity Used:</span>{" "}
                          <span className="text-violet-400 font-medium">{u.quantity_used}</span>
                        </div>
                        <div>
                          <span className="text-purple-400">Date:</span>{" "}
                          <span className="text-purple-300">
                            {new Date(u.created_at).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div>
              <h3 className="text-2xl font-semibold text-white mb-6">
                {state.filterCategory} Items ({visibleItems.length})
              </h3>

              {state.loading ? (
                <div className="text-center py-20 text-purple-400">Loading inventory...</div>
              ) : visibleItems.length === 0 ? (
                <div className="text-center py-20 text-purple-400 bg-white/5 backdrop-blur-xl rounded-3xl p-12 border border-purple-500/20">
                  No items found in this category
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {visibleItems.map((it) => (
                    <div
                      key={it.id}
                      className="bg-white/5 backdrop-blur-2xl border border-purple-500/20 hover:border-purple-400/40 rounded-3xl p-5 transition-all hover:-translate-y-1 flex flex-col h-full"
                    >
                      <div className="flex-1">
                        <h4 className="font-semibold text-lg text-white line-clamp-2 leading-tight">
                          {it.name}
                        </h4>
                        <p className="text-purple-400 text-sm mt-1">{it.category}</p>

                        <div className="mt-4 flex items-center gap-4 text-sm text-purple-200">
                          <div>Stock: <span className="text-white font-medium">{it.qty}</span></div>
                          <div>Cost: <span className="text-violet-400">₹{it.cost}</span></div>
                        </div>

                        {it.staffAssignments?.length > 0 && (
                          <div className="mt-5">
                            <p className="text-purple-300 text-xs font-medium mb-2">ASSIGNMENTS</p>
                            <div className="space-y-2 max-h-32 overflow-y-auto custom-scroller pr-1">
                              {it.staffAssignments.map((s) => (
                                <div
                                  key={s.id}
                                  className="bg-purple-950/40 border border-purple-800/30 rounded-xl p-3 text-xs flex justify-between items-center"
                                >
                                  <div className="flex-1 min-w-0">
                                    <div className="font-medium text-white truncate">{s.staffName}</div>
                                    <div className="text-purple-400 mt-0.5 text-[10px]">
                                      Staff: {s.staffUsage} • Cust: {s.customerUsage}
                                    </div>
                                    {s.endDate && (
                                      <div className="text-purple-500 text-[10px] mt-1">
                                        Ends: {new Date(s.endDate).toLocaleDateString()}
                                      </div>
                                    )}
                                  </div>
                                  <button
                                    onClick={() =>
                                      setState((p) => ({
                                        ...p,
                                        editAssignModal: { item: it, index: s.id },
                                        editAssignForm: {
                                          endDate: s.endDate ? s.endDate.split("T")[0] : "",
                                          staffUsage: s.staffUsage || 0,
                                          customerUsage: s.customerUsage || 0,
                                        },
                                      }))
                                    }
                                    className="ml-2 px-3 py-1 text-[10px] bg-violet-600 hover:bg-violet-700 text-white rounded-lg transition-colors flex-shrink-0"
                                  >
                                    Edit
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-3 mt-6 pt-4 border-t border-purple-500/10">
                        <button
                          onClick={() => setState((p) => ({ ...p, assignModal: it }))}
                          className="flex-1 py-2.5 bg-white/10 hover:bg-white/20 border border-white/30 text-white font-medium rounded-2xl transition-all text-sm"
                        >
                          Assign Staff
                        </button>
                        <button
                          onClick={() => removeItem(it)}
                          className="flex-1 py-2.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 hover:text-red-300 font-medium rounded-2xl transition-all text-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Assign Staff Modal */}
      {state.assignModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#2a0d2b] border border-purple-500/30 rounded-3xl p-8 w-full max-w-lg backdrop-blur-2xl max-h-[90vh] overflow-y-auto custom-scroller">
            <h3 className="text-2xl font-semibold text-white mb-6">
              Assign Staff to {state.assignModal.name}
            </h3>

            <div className="space-y-6">
              <div>
                <label className="block text-purple-300 mb-2 font-medium">
                  Select Staff (Hold Ctrl/Cmd for multiple)
                </label>
                <select
                  multiple
                  value={state.selectedStaff}
                  onChange={(e) =>
                    setState((p) => ({
                      ...p,
                      selectedStaff: Array.from(e.target.selectedOptions, (o) => o.value),
                    }))
                  }
                  className="w-full h-40 bg-white/10 border border-purple-400/30 text-white rounded-2xl p-3 focus:outline-none focus:border-violet-400 custom-scroller"
                >
                  {state.staffList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-purple-300 mb-2 font-medium">Start Date</label>
                <input
                  type="date"
                  value={state.assignForm.startDate}
                  onChange={(e) =>
                    setState((p) => ({
                      ...p,
                      assignForm: { ...p.assignForm, startDate: e.target.value },
                    }))
                  }
                  className="w-full bg-white/10 border border-purple-400/30 focus:border-violet-400 text-white rounded-2xl px-5 py-3.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-purple-300 mb-2 font-medium">Staff Usage</label>
                  <input
                    type="number"
                    placeholder="e.g. 10"
                    value={state.assignForm.staffUsage || ""}
                    onChange={(e) =>
                      setState((p) => ({
                        ...p,
                        assignForm: {
                          ...p.assignForm,
                          staffUsage: e.target.value === "" ? 0 : Number(e.target.value),
                        },
                      }))
                    }
                    className="w-full bg-white/10 border border-purple-400/30 focus:border-violet-400 text-white rounded-2xl px-5 py-3.5"
                  />
                </div>
                <div>
                  <label className="block text-purple-300 mb-2 font-medium">Customer Usage (Optional)</label>
                  <input
                    type="number"
                    placeholder="e.g. 5"
                    value={state.assignForm.customerUsage || ""}
                    onChange={(e) =>
                      setState((p) => ({
                        ...p,
                        assignForm: {
                          ...p.assignForm,
                          customerUsage: e.target.value === "" ? 0 : Number(e.target.value),
                        },
                      }))
                    }
                    className="w-full bg-white/10 border border-purple-400/30 focus:border-violet-400 text-white rounded-2xl px-5 py-3.5"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-4 mt-10">
              <button
                onClick={() => assignStaff(state.assignModal.id)}
                className="flex-1 py-3.5 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-2xl transition-all"
              >
                Save Assignment
              </button>
              <button
                onClick={() => setState((p) => ({ ...p, assignModal: null, selectedStaff: [] }))}
                className="flex-1 py-3.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-medium rounded-2xl transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Assignment Modal */}
      {state.editAssignModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#2a0d2b] border border-purple-500/30 rounded-3xl p-8 w-full max-w-md">
            <h3 className="text-2xl font-semibold text-white mb-2">Edit Assignment</h3>
            <p className="text-purple-400 mb-6">
              {state.editAssignModal.item?.name}
            </p>

            <div className="space-y-6">
              <div>
                <label className="block text-purple-300 mb-2 font-medium">End Date</label>
                <input
                  type="date"
                  value={state.editAssignForm.endDate}
                  onChange={(e) =>
                    setState((p) => ({
                      ...p,
                      editAssignForm: { ...p.editAssignForm, endDate: e.target.value },
                    }))
                  }
                  className="w-full bg-white/10 border border-purple-400/30 focus:border-violet-400 text-white rounded-2xl px-5 py-3.5"
                />
              </div>

              <div>
                <label className="block text-purple-300 mb-2 font-medium">Staff Usage</label>
                <input
                  type="number"
                  value={state.editAssignForm.staffUsage}
                  onChange={(e) =>
                    setState((p) => ({
                      ...p,
                      editAssignForm: {
                        ...p.editAssignForm,
                        staffUsage: Number(e.target.value),
                      },
                    }))
                  }
                  className="w-full bg-white/10 border border-purple-400/30 focus:border-violet-400 text-white rounded-2xl px-5 py-3.5"
                />
              </div>

              <div>
                <label className="block text-purple-300 mb-2 font-medium">Customer Usage</label>
                <input
                  type="number"
                  value={state.editAssignForm.customerUsage}
                  onChange={(e) =>
                    setState((p) => ({
                      ...p,
                      editAssignForm: {
                        ...p.editAssignForm,
                        customerUsage: Number(e.target.value),
                      },
                    }))
                  }
                  className="w-full bg-white/10 border border-purple-400/30 focus:border-violet-400 text-white rounded-2xl px-5 py-3.5"
                />
              </div>
            </div>

            <div className="flex gap-4 mt-10">
              <button
                onClick={() =>
                  updateAssignment(
                    state.editAssignModal.item.id,
                    state.editAssignModal.index
                  )
                }
                className="flex-1 py-3.5 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-2xl transition-all"
              >
                Update Assignment
              </button>
              <button
                onClick={() => setState((p) => ({ ...p, editAssignModal: null }))}
                className="flex-1 py-3.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-medium rounded-2xl transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}