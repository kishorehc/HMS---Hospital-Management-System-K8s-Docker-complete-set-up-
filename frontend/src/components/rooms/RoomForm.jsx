import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const blank = { roomNumber: '', floor: '', roomType: 'General', capacity: 1, pricePerDay: '', status: 'Available' };

export default function RoomForm({ room, onClose, onSaved }) {
  const [form, setForm] = useState(blank);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => { if (room) setForm({ ...blank, ...room }); }, [room]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (room) await api.put(`/rooms/${room._id}`, form);
      else await api.post('/rooms', form);
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save room');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        <div className="px-5 py-4 border-b flex justify-between items-center">
          <h2 className="font-semibold text-gray-800">{room ? 'Edit Room' : 'Add Room'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <input name="roomNumber" value={form.roomNumber} onChange={handleChange} placeholder="Room Number" required className="border rounded px-3 py-2 text-sm" />
            <input name="floor" type="number" value={form.floor} onChange={handleChange} placeholder="Floor" required className="border rounded px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <select name="roomType" value={form.roomType} onChange={handleChange} className="border rounded px-3 py-2 text-sm">
              {['General', 'Semi-Private', 'Private', 'ICU', 'Emergency'].map((t) => <option key={t}>{t}</option>)}
            </select>
            <input name="capacity" type="number" value={form.capacity} onChange={handleChange} placeholder="Capacity" required className="border rounded px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input name="pricePerDay" type="number" value={form.pricePerDay} onChange={handleChange} placeholder="Price / Day" required className="border rounded px-3 py-2 text-sm" />
            <select name="status" value={form.status} onChange={handleChange} className="border rounded px-3 py-2 text-sm">
              {['Available', 'Occupied', 'Maintenance'].map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm rounded-md border">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 text-sm rounded-md bg-brand-600 text-white disabled:opacity-50">
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
