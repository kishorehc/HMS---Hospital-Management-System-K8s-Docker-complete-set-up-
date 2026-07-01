import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const blank = {
  firstName: '', lastName: '', specialization: '', email: '', phone: '',
  experience: '', qualification: '', department: '', consultationFee: '', status: 'Active'
};

export default function DoctorForm({ doctor, onClose, onSaved }) {
  const [form, setForm] = useState(blank);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (doctor) setForm({ ...blank, ...doctor });
  }, [doctor]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (doctor) await api.put(`/doctors/${doctor._id}`, form);
      else await api.post('/doctors', form);
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save doctor');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="px-5 py-4 border-b flex justify-between items-center">
          <h2 className="font-semibold text-gray-800">{doctor ? 'Edit Doctor' : 'Add Doctor'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <input name="firstName" value={form.firstName} onChange={handleChange} placeholder="First Name" required className="border rounded px-3 py-2 text-sm" />
            <input name="lastName" value={form.lastName} onChange={handleChange} placeholder="Last Name" required className="border rounded px-3 py-2 text-sm" />
          </div>
          <input name="specialization" value={form.specialization} onChange={handleChange} placeholder="Specialization" required className="border rounded px-3 py-2 text-sm w-full" />
          <div className="grid grid-cols-2 gap-3">
            <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="Email" required className="border rounded px-3 py-2 text-sm" />
            <input name="phone" value={form.phone} onChange={handleChange} placeholder="Phone" required className="border rounded px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input name="experience" type="number" value={form.experience} onChange={handleChange} placeholder="Years Experience" className="border rounded px-3 py-2 text-sm" />
            <input name="consultationFee" type="number" value={form.consultationFee} onChange={handleChange} placeholder="Consultation Fee" className="border rounded px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input name="qualification" value={form.qualification} onChange={handleChange} placeholder="Qualification" className="border rounded px-3 py-2 text-sm" />
            <input name="department" value={form.department} onChange={handleChange} placeholder="Department" className="border rounded px-3 py-2 text-sm" />
          </div>
          <select name="status" value={form.status} onChange={handleChange} className="border rounded px-3 py-2 text-sm w-full">
            {['Active', 'Inactive', 'On Leave'].map((s) => <option key={s}>{s}</option>)}
          </select>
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
