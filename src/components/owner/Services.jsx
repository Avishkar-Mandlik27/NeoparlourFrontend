import React, { useEffect, useRef, useState } from "react";
import "./styles/Services.css";




export default function OwnerServices({ salonId }) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("ownerToken");
  const [open, setOpen] = useState(false);

  
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState("");
  const [duration, setDuration] = useState(30);
  const [price, setPrice] = useState(100);
  const [category, setCategory] = useState("Women");
  const [imageFile, setImageFile] = useState(null); 
  const [imagePreview, setImagePreview] = useState(""); 
  const [active, setActive] = useState(true);

  
  const [selectedCategory, setSelectedCategory] = useState("Women");
  const CATEGORIES = ["Women", "Men", "Kids"];

const TOP_25_SERVICES = [
  "Haircut",
  "Hair Trim",
  "Hair Wash",
  "Blow Dry",
  "Hair Styling",
  "Hair Coloring",
  "Hair Highlights",
  "Hair Smoothening",
  "Hair Straightening",
  "Hair Keratin Treatment",
  "Hair Spa",
  "Scalp Treatment",
  "Beard Trim",
  "Shaving",
  "Facial",
  "Cleanup",
  "Manicure",
  "Pedicure",
  "Waxing",
  "Threading",
  "Eyebrow Shaping",
  "Bridal Makeup",
  "Party Makeup",
  "Head Massage",
  "Full Body Massage"
];

  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [facingMode, setFacingMode] = useState("user"); 
  const streamRef = useRef(null);
  const [cameraError, setCameraError] = useState("");

  useEffect(() => {
    async function load() {
      if (!salonId) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`http://localhost:5000/api/services/${encodeURIComponent(salonId)}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        if (!res.ok) {
          setServices([]);
          setLoading(false);
          return;
        }
        const d = await res.json();
        if (d.ok) setServices(d.services || []);
      } catch (e) {
        console.error("Owner services load error:", e);
        setServices([]);
      } finally {
        setLoading(false);
      }
    }
    load();
    
    return () => stopCamera();
    
  }, [salonId]);

  
  function resizeFileToDataURL(file, maxWidth = 900, quality = 0.7) {
    return new Promise((resolve, reject) => {
      
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxWidth / img.width);
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          try {
            const dataUrl = canvas.toDataURL("image/jpeg", quality);
            resolve(dataUrl);
          } catch (err) {
            reject(err);
          }
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  
  async function startCamera() {
    setCameraError("");
    try {
      
      const constraints = { video: { facingMode }, audio: false };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        
        videoRef.current.muted = true;
        await videoRef.current.play().catch(err => {
          
          console.warn("Video play blocked:", err);
        });
      }
      setCameraOn(true);
    } catch (err) {
      console.error("Camera start failed:", err);
      setCameraError(String(err?.message || err));
      setCameraOn(false);
    }
  }

  // Stop camera tracks
  function stopCamera() {
    try {
      const s = streamRef.current;
      if (s) {
        s.getTracks().forEach(t => t.stop());
      }
    } catch (e) { /* ignore */ }
    streamRef.current = null;
    if (videoRef.current) {
      try { videoRef.current.pause(); } catch(e) {}
      videoRef.current.srcObject = null;
    }
    setCameraOn(false);
  }

  // Capture snapshot from video -> setImagePreview
  function captureFromCamera() {
    if (!videoRef.current) return;
    const v = videoRef.current;
    const w = v.videoWidth || 640;
    const h = v.videoHeight || 480;
    const canvas = canvasRef.current || document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    // draw current video frame
    ctx.drawImage(v, 0, 0, w, h);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    setImagePreview(dataUrl);
    setImageFile(null); 
    setCapturing(true);
  }

  
  function onFileChange(e) {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    setImageFile(f);
    setImagePreview(URL.createObjectURL(f));
    
    if (cameraOn) stopCamera();
  }

  function startEdit(svc) {
    setEditing(svc);
    setName(svc.name || "");
    setDuration(svc.duration || 30);
    setPrice(svc.price || 0);
    setCategory(CATEGORIES.includes(svc.category) ? svc.category : "Other");
    setActive(svc.active !== false);
    setImagePreview(svc.image || "");
    setImageFile(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleAddOrUpdate(e) {
    e.preventDefault();
    if (!name.trim()) return alert("Service name required");
    
    let imageData = "";
    if (imageFile) {
      try {
        imageData = await resizeFileToDataURL(imageFile, 900, 0.75);
      } catch (err) {
        console.warn("Resize failed, using raw file fallback", err);
        imageData = await new Promise((res, rej) => {
          const r = new FileReader();
          r.onload = () => res(r.result);
          r.onerror = rej;
          r.readAsDataURL(imageFile);
        });
      }
    } else if (imagePreview) {
      
      if (imagePreview.startsWith("data:")) {
        imageData = imagePreview;
      } else {
        
        try {
          const response = await fetch(imagePreview);
          const blob = await response.blob();
          imageData = await resizeFileToDataURL(new File([blob], "img.jpg"), 900, 0.75);
        } catch (err) {
          console.warn("Failed to convert preview url:", err);
        }
      }
    } else if (editing && editing.image) {
      imageData = editing.image;
    }

    const body = {
      name,
      duration,
      price,
      category,
      image: imageData, 
      
      active
    };

    try {
      let res, d;
      if (editing) {
        res = await fetch(`http://localhost:5000/api/services/update/${editing.id}`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: token ? `Bearer ${token}` : "" },
          body: JSON.stringify(body)
        });
        d = await res.json();
        if (!res.ok) return alert(d.error || "Update failed");
        setServices(prev => prev.map(s => (s.id === d.service.id ? d.service : s)));
        alert("Service updated");
      } else {
        res = await fetch("http://localhost:5000/api/services/add", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: token ? `Bearer ${token}` : "" },
          body: JSON.stringify(body)
        });
        d = await res.json();
        if (!res.ok) return alert(d.error || "Add failed");
        setServices(prev => [d.service, ...prev]);
        alert("Service added");
      }

      // reset
      setEditing(null);
      setName(""); setDuration(30); setPrice(100); setCategory("Women");
      setImageFile(null); setImagePreview(""); setActive(true);
      setCapturing(false);
    } catch (err) {
      console.error(err);
      alert("Network error");
    }
  }

  async function toggleActive(svc) {
    const newActive = !(svc.active !== false);
    try {
      const res = await fetch(`http://localhost:5000/api/services/update/${svc.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: token ? `Bearer ${token}` : "" },
        body: JSON.stringify({ active: newActive })
      });
      const d = await res.json();
      if (!res.ok) return alert(d.error || "Toggle failed");
      setServices(prev => prev.map(s => s.id === d.service.id ? d.service : s));
    } catch (e) {
      console.error(e);
      alert("Toggle failed");
    }
  }

  async function deleteService(id) {
    if (!confirm("Delete this service?")) return;
    try {
      const res = await fetch(`http://localhost:5000/api/services/delete/${id}`, {
        method: "POST",
        headers: { Authorization: token ? `Bearer ${token}` : "" }
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) return alert(d.error || "Delete failed");
      setServices(prev => prev.filter(s => s.id !== id));
    } catch (e) {
      console.error(e);
      alert("Delete failed");
    }
  }

  
  const visibleServices = services.filter(s => (s.category || "Other") === selectedCategory);

  return (
    <section className="sv-panel">
      <h2>Manage Services</h2>

      <form className="owner-service-form" onSubmit={handleAddOrUpdate} style={{ marginBottom: 18 }}>
        <div style={{ display: "grid", gap: 8 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
  
  {/* Dropdown for Top 25 */}
  <div className="custom-dropdown">
  <div
    className="dropdown-selected"
    onClick={() => setOpen(prev => !prev)}
  >
    {name || "Select from Top 25 Services"}
  </div>

  {open && (
    <div className="dropdown-menu">
      {TOP_25_SERVICES.map(service => (
        <div
          key={service}
          className="dropdown-item"
          onClick={() => {
            setName(service);
            setOpen(false);
          }}
        >
          {service}
        </div>
      ))}
    </div>
  )}
</div>

  {/* Manual Input */}
  <input
    value={name}
    onChange={e => setName(e.target.value)}
    placeholder="Or type custom service name"
  />

</div>

          <div style={{ display: "flex", gap: 8 }}>
            <input type="number" value={duration} onChange={e => setDuration(+e.target.value)} placeholder="Duration (mins)" />
            <input type="number" value={price} onChange={e => setPrice(+e.target.value)} placeholder="Price (₹)" />
            <select value={category} onChange={e => setCategory(e.target.value)}>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start", flexWrap: "wrap" }}>
            <div style={{ flex: "1 1 320px" }}>
              <label style={{ display: "block", marginBottom: 6 }}>Upload Image</label>
              <input type="file" accept="image/*" onChange={onFileChange} />
              <div className="muted small" style={{ marginTop: 6 }}>Or capture with camera below.</div>
            </div>

            <div style={{ minWidth: 320 }}>
              <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                <button type="button" className="btn small" onClick={() => {
                  
                  setFacingMode(f => f === "user" ? "environment" : "user");
                  if (cameraOn) {
                    stopCamera();
                    setTimeout(() => startCamera(), 250);
                  }
                }}>
                  Toggle Camera ({facingMode === "user" ? "Front" : "Rear"})
                </button>

                {!cameraOn ? (
                  <button type="button" className="btn small" onClick={() => startCamera()}>Start Camera</button>
                ) : (
                  <button type="button" className="btn small danger" onClick={() => stopCamera()}>Stop Camera</button>
                )}

                <button type="button" className="btn small" onClick={() => captureFromCamera()} disabled={!cameraOn}>Capture</button>
              </div>

              <div style={{
                width: 320,
                height: 220,
                background: "#111",
                borderRadius: 8,
                overflow: "hidden",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}>
                
                <video
                  ref={videoRef}
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: cameraOn ? 'block' : 'none' }}
                  playsInline
                  muted
                />
                
                {!cameraOn && !imagePreview && (
                  <div style={{ color: "#fff", padding: 12, textAlign: "center" }}>
                    Camera preview — start camera to capture
                  </div>
                )}
              </div>

              {cameraError && <div style={{ color: "crimson", marginTop: 8 }}>{cameraError}</div>}
            </div>
          </div>

          
          <div style={{ marginTop: 8 }}>
            <label style={{ display: "block", marginBottom: 6 }}>Preview</label>
            <div style={{
              width: 240, height: 160, borderRadius: 8, overflow: "hidden", background: "#f4f4f4",
              display: "flex", alignItems: "center", justifyContent: "center"
            }}>
              {imagePreview ? <img src={imagePreview} alt="preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div className="muted">No preview</div>}
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" checked={active} onChange={e => setActive(e.target.checked)} /> Active
          </label>

          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn" type="submit">{editing ? "Save Changes" : "Add Service"}</button>
            {editing && <button type="button" className="btn" onClick={() => {
              setEditing(null); setName(''); setDuration(30); setPrice(100); setCategory("Women");
              setImageFile(null); setImagePreview(''); setActive(true); setCapturing(false);
            }}>Cancel</button>}
          </div>
        </div>
      </form>

      
      <div className="category-tabs" style={{ marginBottom: 16 }}>
        {CATEGORIES.map(cat => (
          <button key={cat} className={`btn small ${selectedCategory === cat ? 'active' : ''}`} onClick={() => setSelectedCategory(cat)}>
            {cat}
          </button>
        ))}
      </div>

      <h3>{selectedCategory} Services</h3>
      {visibleServices.length === 0 ? <p>No {selectedCategory.toLowerCase()} services yet.</p> : (
        <div className="services-grid">
          {visibleServices.map(s => (
            <div className="service-card" key={s.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong>{s.name}</strong>
                  <div className="muted small">{s.duration} mins • ₹{s.price}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {s.image ? <img src={s.image} alt={s.name} style={{ width: 72, height: 72, objectFit: 'cover', borderRadius: 6 }} /> : <div style={{ width: 72, height: 72, background: '#eee', borderRadius: 6 }} />}
                </div>
              </div>
              <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                <button className="btn small" onClick={() => startEdit(s)}>Edit</button>
                <button className="btn small" onClick={() => toggleActive(s)}>{s.active ? 'Disable' : 'Enable'}</button>
                <button className="btn small danger" onClick={() => deleteService(s.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      
      <canvas ref={canvasRef} style={{ display: "none" }} />
    </section>
  );
}
