import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { MobileTimePicker } from '@mui/x-date-pickers/MobileTimePicker';
import dayjs from 'dayjs';

const API = import.meta.env.VITE_API_URL;

export function ProfileModal({
  isOpen,
  onClose,
  owner,
  salonId,
  qrSrc,
  downloadQr,
  onUpdate,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    salon_name: '',
    email: '',
    open_time: '', // stored as "HH:mm" (24h format)
    close_time: '',
    holidays: [],
    logo: null,
    logoPreview: '',
  });

  const [newHoliday, setNewHoliday] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const formatTo12Hour = (time24) => {
    if (!time24) return '';
    return dayjs(`2000-01-01 ${time24}`).format('hh:mm A');
  };

  useEffect(() => {
    if (isOpen && owner) {
      setFormData({
        salon_name: owner.salon_name || '',
        email: owner.email || '',
        open_time: owner.open_time || '',
        close_time: owner.close_time || '',
        holidays: Array.isArray(owner.holidays) ? [...owner.holidays] : [],
        logo: null,
        logoPreview: owner.logo
          ? owner.logo.startsWith('http')
            ? owner.logo
            : `${API}${owner.logo}`
          : '',
      });
      setIsEditing(false);
      setNewHoliday('');
    }
  }, [isOpen, owner]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({
        ...prev,
        logo: file,
        logoPreview: URL.createObjectURL(file),
      }));
    }
  };

  const handleTimeChange = (field) => (newValue) => {
    if (newValue) {
      const time24 = newValue.format('HH:mm');
      setFormData((prev) => ({ ...prev, [field]: time24 }));
    } else {
      setFormData((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const addHoliday = () => {
    if (newHoliday && !formData.holidays.includes(newHoliday)) {
      setFormData((prev) => ({
        ...prev,
        holidays: [...prev.holidays, newHoliday].sort(),
      }));
      setNewHoliday('');
    }
  };

  const removeHoliday = (date) => {
    setFormData((prev) => ({
      ...prev,
      holidays: prev.holidays.filter((d) => d !== date),
    }));
  };

  const handleUpdate = async () => {
    const token = localStorage.getItem('ownerToken');

    if (!token) {
      alert('Authentication token not found. Please log in again.');
      return;
    }

    const payload = new FormData();
    payload.append('salon_name', formData.salon_name);
    payload.append('email', formData.email);
    payload.append('open_time', formData.open_time);
    payload.append('close_time', formData.close_time);
    payload.append('holidays', JSON.stringify(formData.holidays));

    if (formData.logo) {
      payload.append('logo', formData.logo);
    }

    setIsSaving(true);

    try {
      const response = await axios.put(`${API}/api/owner/profile`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          // Content-Type is automatically set by axios when using FormData
        },
      });

      alert('Profile updated successfully!');

      setIsEditing(false);

      // Notify parent component to refresh data
      if (onUpdate) onUpdate();

      // Optional: also dispatch global event (like in OwnerProfile)
      window.dispatchEvent(new Event('ownerUpdated'));
    } catch (error) {
      console.error('Profile update failed:', error);

      let message = 'Failed to update profile';
      if (error.response?.data?.message) {
        message += `: ${error.response.data.message}`;
      } else if (error.message) {
        message += `: ${error.message}`;
      }

      alert(message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      salon_name: owner?.salon_name || '',
      email: owner?.email || '',
      open_time: owner?.open_time || '',
      close_time: owner?.close_time || '',
      holidays: Array.isArray(owner?.holidays) ? [...owner.holidays] : [],
      logo: null,
      logoPreview: owner?.logo
        ? owner.logo.startsWith('http')
          ? owner.logo
          : `${API}${owner.logo}`
        : '',
    });
    setIsEditing(false);
    setNewHoliday('');
  };

  if (!isOpen) return null;

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <div
        className="fixed inset-0 bg-black/70 flex items-center justify-center z-[1000] p-4 sm:p-6 overflow-y-auto"
        onClick={onClose}
      >
        <div
          className="bg-[#371238] border border-purple-600/40 rounded-xl w-full max-w-[95vw] sm:max-w-[90vw] md:max-w-[85vw] lg:max-w-4xl shadow-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="max-h-[90vh] overflow-y-auto overscroll-contain scrollbar-thin scrollbar-thumb-purple-600 scrollbar-track-purple-900/30">
            <div className="p-5 sm:p-6 md:p-8 lg:p-10">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl sm:text-2xl font-bold text-white">Profile Settings</h3>
                <button
                  onClick={onClose}
                  className="text-gray-400 hover:text-white text-3xl leading-none focus:outline-none"
                  aria-label="Close"
                >
                  ×
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 xl:gap-12">
                {/* Left Column - Main Info */}
                <div className="space-y-6">
                  <div>
                    <label className="block text-purple-300 text-sm mb-1.5 font-medium">Salon Name</label>
                    {isEditing ? (
                      <input
                        type="text"
                        name="salon_name"
                        value={formData.salon_name}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 bg-[#2a0d2b] border border-purple-600/50 rounded-lg text-white focus:outline-none focus:border-[#FA891A] focus:ring-1 focus:ring-[#FA891A]/50"
                        placeholder="Enter salon name"
                      />
                    ) : (
                      <p className="text-white text-lg font-medium break-words">{owner?.salon_name || '—'}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-purple-300 text-sm mb-1.5 font-medium">Email</label>
                    {isEditing ? (
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full px-4 py-2.5 bg-[#2a0d2b] border border-purple-600/50 rounded-lg text-white focus:outline-none focus:border-[#FA891A] focus:ring-1 focus:ring-[#FA891A]/50"
                        placeholder="Enter email address"
                      />
                    ) : (
                      <p className="text-white text-lg break-words">{owner?.email || '—'}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-purple-300 text-sm mb-1.5 font-medium">Open Time</label>
                    {isEditing ? (
                      <MobileTimePicker
                        value={
                          formData.open_time
                            ? dayjs(`2000-01-01 ${formData.open_time}`)
                            : null
                        }
                        onChange={handleTimeChange('open_time')}
                        ampm={true}
                        slotProps={{
                          textField: {
                            fullWidth: true,
                            placeholder: 'Select open time',
                            sx: {
                              '& .MuiInputBase-root': {
                                bgcolor: '#2a0d2b',
                                borderRadius: '0.5rem',
                                color: 'white',
                                '& fieldset': { borderColor: 'rgba(147, 51, 234, 0.5)' },
                                '&:hover fieldset': { borderColor: '#FA891A' },
                                '&.Mui-focused fieldset': {
                                  borderColor: '#FA891A',
                                  boxShadow: '0 0 0 1px #FA891A',
                                },
                              },
                              '& .MuiInputLabel-root': { color: '#d8b4fe' },
                              '& .MuiInputLabel-root.Mui-focused': { color: '#FA891A' },
                            },
                          },
                        }}
                        DialogProps={{
                          sx: {
                            '& .MuiDialog-paper': {
                              bgcolor: '#371238',
                              color: 'white',
                              borderRadius: '1rem',
                              border: '1px solid rgba(147, 51, 234, 0.4)',
                            },
                          },
                        }}
                        PopperProps={{
                          sx: {
                            '& .MuiPaper-root': {
                              bgcolor: '#2a0d2b',
                              color: 'white',
                            },
                            '& .MuiClock-root': {
                              bgcolor: '#371238',
                            },
                            '& .MuiClockNumber-root': {
                              color: 'white',
                            },
                            '& .Mui-selected': {
                              bgcolor: '#FA891A !important',
                              color: 'black !important',
                            },
                            '& .MuiClockPointer-root': {
                              backgroundColor: '#FA891A',
                            },
                            '& .MuiClock-pin': {
                              backgroundColor: '#FA891A',
                            },
                          },
                        }}
                      />
                    ) : (
                      <p className="text-white text-lg">
                        {formData.open_time ? formatTo12Hour(formData.open_time) : '—'}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-purple-300 text-sm mb-1.5 font-medium">Close Time</label>
                    {isEditing ? (
                      <MobileTimePicker
                        value={
                          formData.close_time
                            ? dayjs(`2000-01-01 ${formData.close_time}`)
                            : null
                        }
                        onChange={handleTimeChange('close_time')}
                        ampm={true}
                        slotProps={{
                          textField: {
                            fullWidth: true,
                            placeholder: 'Select close time',
                            sx: {
                              '& .MuiInputBase-root': {
                                bgcolor: '#2a0d2b',
                                borderRadius: '0.5rem',
                                color: 'white',
                                '& fieldset': { borderColor: 'rgba(147, 51, 234, 0.5)' },
                                '&:hover fieldset': { borderColor: '#FA891A' },
                                '&.Mui-focused fieldset': {
                                  borderColor: '#FA891A',
                                  boxShadow: '0 0 0 1px #FA891A',
                                },
                              },
                              '& .MuiInputLabel-root': { color: '#d8b4fe' },
                              '& .MuiInputLabel-root.Mui-focused': { color: '#FA891A' },
                            },
                          },
                        }}
                        DialogProps={{
                          sx: {
                            '& .MuiDialog-paper': {
                              bgcolor: '#371238',
                              color: 'white',
                              borderRadius: '1rem',
                              border: '1px solid rgba(147, 51, 234, 0.4)',
                            },
                          },
                        }}
                        PopperProps={{
                          sx: {
                            '& .MuiPaper-root': {
                              bgcolor: '#2a0d2b',
                              color: 'white',
                            },
                            '& .MuiClock-root': {
                              bgcolor: '#371238',
                            },
                            '& .MuiClockNumber-root': {
                              color: 'white',
                            },
                            '& .Mui-selected': {
                              bgcolor: '#FA891A !important',
                              color: 'black !important',
                            },
                            '& .MuiClockPointer-root': {
                              backgroundColor: '#FA891A',
                            },
                            '& .MuiClock-pin': {
                              backgroundColor: '#FA891A',
                            },
                          },
                        }}
                      />
                    ) : (
                      <p className="text-white text-lg">
                        {formData.close_time ? formatTo12Hour(formData.close_time) : '—'}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-purple-300 text-sm mb-1.5 font-medium">Salon ID</label>
                    <p className="font-mono text-white text-base break-all bg-[#2a0d2b]/50 p-2.5 rounded-lg border border-purple-700/30">
                      {salonId || '—'}
                    </p>
                  </div>

                  <button
                    onClick={isEditing ? handleUpdate : () => setIsEditing(true)}
                    disabled={isSaving}
                    className={`px-6 py-3 rounded-lg text-white font-medium transition-colors w-full sm:w-auto ${
                      isEditing
                        ? 'bg-green-600 hover:bg-green-700'
                        : 'bg-[#FA891A] hover:bg-orange-600'
                    } ${isSaving ? 'opacity-70 cursor-not-allowed' : ''}`}
                  >
                    {isSaving
                      ? 'Saving...'
                      : isEditing
                      ? 'Save Changes'
                      : 'Edit Profile'}
                  </button>
                </div>

                {/* Right Column - Logo + Holidays */}
                <div className="space-y-8">
                  <div>
                    <label className="block text-purple-300 text-sm mb-2 font-medium">Salon Logo</label>
                    <div className="flex flex-col items-center sm:items-start gap-4">
                      <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-xl overflow-hidden border-2 border-purple-600/40 bg-[#2a0d2b]/70 flex items-center justify-center">
                        {formData.logoPreview ? (
                          <img
                            src={formData.logoPreview}
                            alt="Salon Logo Preview"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-purple-400 text-sm">No logo</span>
                        )}
                      </div>

                      {isEditing && (
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoChange}
                          className="text-sm text-purple-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-[#FA891A]/20 file:text-[#FA891A] hover:file:bg-[#FA891A]/30"
                        />
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-purple-300 text-sm mb-2 font-medium">Holidays</label>

                    {isEditing ? (
                      <div className="space-y-3">
                        <div className="flex gap-3">
                          <input
                            type="date"
                            value={newHoliday}
                            onChange={(e) => setNewHoliday(e.target.value)}
                            className="flex-1 px-4 py-2.5 bg-[#2a0d2b] border border-purple-600/50 rounded-lg text-white focus:outline-none focus:border-[#FA891A]"
                          />
                          <button
                            type="button"
                            onClick={addHoliday}
                            className="px-5 py-2.5 bg-[#FA891A]/80 hover:bg-[#FA891A] text-white rounded-lg transition-colors"
                          >
                            Add
                          </button>
                        </div>

                        <ul className="space-y-2 max-h-40 overflow-y-auto pr-2">
                          {formData.holidays.map((date) => (
                            <li
                              key={date}
                              className="flex justify-between items-center bg-[#2a0d2b]/70 px-4 py-2 rounded-lg border border-purple-700/30 text-white text-sm"
                            >
                              {date}
                              <button
                                onClick={() => removeHoliday(date)}
                                className="text-red-400 hover:text-red-300"
                              >
                                Remove
                              </button>
                            </li>
                          ))}
                          {formData.holidays.length === 0 && (
                            <li className="text-purple-400 text-sm italic">No holidays added</li>
                          )}
                        </ul>
                      </div>
                    ) : (
                      <div className="bg-[#2a0d2b]/50 p-4 rounded-lg border border-purple-700/30 min-h-[120px]">
                        {formData.holidays.length > 0 ? (
                          <ul className="space-y-1.5 text-white text-sm">
                            {formData.holidays.map((d) => (
                              <li key={d}>{d}</li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-purple-400 text-sm italic">No holidays set</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-10 flex flex-col sm:flex-row justify-end gap-4">
                {isEditing && (
                  <button
                    onClick={handleCancel}
                    disabled={isSaving}
                    className="px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg text-white transition-colors order-2 sm:order-1"
                  >
                    Cancel
                  </button>
                )}

                <button
                  onClick={onClose}
                  className="px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg text-white transition-colors order-1 sm:order-2"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </LocalizationProvider>
  );
}