import React, { useEffect, useState } from "react";
import axios from "axios";
import "./styles/Profile.css";

const API = import.meta.env.VITE_API_URL;

export default function OwnerProfile() {
  const token = localStorage.getItem("ownerToken");

  const [data, setData] = useState({
    salon_name: "",
    email: "",
    open_time: "",
    close_time: "",
    holidays: [],
    logo: "",
  });

  const [file, setFile] = useState(null);
  const [newHoliday, setNewHoliday] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  // ✅ Fetch profile
  useEffect(() => {
    if (!token) return;

    axios
      .get(`${API}/api/owner/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
  const owner = res.data.owner;

  setData({
    ...owner,
    logo: owner.logo
      ? owner.logo.startsWith("http")
        ? owner.logo
        : `${API}${owner.logo}`   // 🔥 FIX HERE (NO extra slash)
      : ""
  });
})
      .catch((err) => console.log(err));
  }, [token]);

  // ✅ Handle input change
  const handleChange = (e) => {
    setData({ ...data, [e.target.name]: e.target.value });
  };

  // ✅ Add holiday
  const addHoliday = () => {
    if (newHoliday) {
      setData({ ...data, holidays: [...data.holidays, newHoliday] });
      setNewHoliday("");
    }
  };

  // ✅ Remove holiday
  const removeHoliday = (date) => {
    setData({
      ...data,
      holidays: data.holidays.filter((d) => d !== date),
    });
  };

  // ✅ Save profile
  const handleSave = async () => {
    const formData = new FormData();

    formData.append("salon_name", data.salon_name);
    formData.append("email", data.email);
    formData.append("open_time", data.open_time);
    formData.append("close_time", data.close_time);
    formData.append("holidays", JSON.stringify(data.holidays));

    if (file) {
      formData.append("logo", file);
    }

    try {
      const res = await axios.put(`${API}/api/owner/profile`, formData, {
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

// 🔥 FULL fresh data from backend
const updatedOwner = {
  ...res.data.owner,
  salonId: res.data.owner.salon_id, // important mapping
};

// save full data
localStorage.setItem("owner", JSON.stringify(updatedOwner));

alert("Profile updated successfully");

// reload dashboard data
window.dispatchEvent(new Event("ownerUpdated"));
    } catch (err) {
      console.log(err);
      alert("Update failed");
    }
  };

  return (
    <div className="profile-container">
      <h2 className="profile-title">Owner Profile</h2>

      {/* Salon Name */}
      <div className="profile-group">
        <label>Salon Name</label>
        <input
          name="salon_name"
          value={data.salon_name || ""}
          onChange={handleChange}
          disabled={!isEditing}
        />
      </div>

      {/* Email */}
      <div className="profile-group">
        <label>Email</label>
        <input
          name="email"
          value={data.email || ""}
          onChange={handleChange}
          disabled={!isEditing}
        />
      </div>

      {/* Timing */}
      <div className="profile-group">
        <label>Open Time</label>
        <input
          type="time"
          name="open_time"
          value={data.open_time || ""}
          onChange={handleChange}
        />
      </div>

      <div className="profile-group">
        <label>Close Time</label>
        <input
          type="time"
          name="close_time"
          value={data.close_time || ""}
          onChange={handleChange}
        />
      </div>

      {/* Logo */}
      <div className="profile-group profile-logo">
        <label>Salon Logo</label>
        <input type="file" onChange={(e) => setFile(e.target.files[0])} />
        {data.logo && (
  <img src={`${data.logo}?t=${Date.now()}`} />
)}
      </div>

      {/* Holidays */}
      <div className="profile-holidays">
        <label>Holidays</label>

        <div>
          <input
            type="date"
            value={newHoliday}
            onChange={(e) => setNewHoliday(e.target.value)}
          />
          <button onClick={addHoliday}>Add</button>
        </div>

        <ul>
          {data.holidays?.map((d) => (
            <li key={d}>
              {d}{" "}
              <button onClick={() => removeHoliday(d)}>Remove</button>
            </li>
          ))}
        </ul>
      </div>

      {/* Buttons */}
      {!isEditing ? (
        <button className="profile-btn" onClick={() => setIsEditing(true)}>
          Edit
        </button>
      ) : (
        <button
          className="profile-btn"
          onClick={() => {
            handleSave();
            setIsEditing(false);
          }}
        >
          Save
        </button>
      )}
    </div>
  );
}