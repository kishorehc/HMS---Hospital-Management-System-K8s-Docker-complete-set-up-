import React, { useState, useEffect } from 'react';
import api from '../../services/api';

const blank = {
  firstName: '', lastName: '', email: '', phone: '', dateOfBirth: '',
  gender: 'Male', bloodGroup: 'O+', assignedDoctor: '', roomNumber: '', status: 'Admitted'
};

export default function PatientForm({ patient, onClose, onSaved }) {
  const [form, setForm] = useState(blank);
  const [doctors, setDoctors] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/doctors').then((res) => setDoctors(res.data.data || []));
    if (patient) {
      setForm({
        ...blank,
        ...patient,
        dateOfBirth: patient.dateOfBirth ? patient.dateOfBirth.slice(0, 10) : '',
        assignedDoctor: patient.assignedDoctor?._id || patient.assignedDoctor || ''
      });
    }
  }, [patient]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = { ...form };
      if (!payload.assignedDoctor) delete payload.assignedDoctor;
      if (patient) {
        await api.put(`/patients/${patient._id}`, payload);
      } else {
        await api.post('/patients', payload);
      }
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save patient');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="px-5 py-4 border-b flex justify-between items-center">
          <h2 className="font-semibold text-gray-800">{patient ? 'Edit Patient' : 'Add Patient'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <input name="firstName" value={form.firstName} onChange={handleChange} placeholder="First Name" required className="border rounded px-3 py-2 text-sm" />
            <input name="lastName" value={form.lastName} onChange={handleChange} placeholder="Last Name" required className="border rounded px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="Email" required className="border rounded px-3 py-2 text-sm" />
            <input name="phone" value={form.phone} onChange={handleChange} placeholder="Phone" required className="border rounded px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={handleChange} required className="border rounded px-3 py-2 text-sm" />
            <select name="gender" value={form.gender} onChange={handleChange} className="border rounded px-3 py-2 text-sm">
              <option>Male</option><option>Female</option><option>Other</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <select name="bloodGroup" value={form.bloodGroup} onChange={handleChange} className="border rounded px-3 py-2 text-sm">
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => <option key={b}>{b}</option>)}
            </select>
            <select name="status" value={form.status} onChange={handleChange} className="border rounded px-3 py-2 text-sm">
              {['Admitted', 'Discharged', 'Outpatient', 'Critical'].map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <select name="assignedDoctor" value={form.assignedDoctor} onChange={handleChange} className="border rounded px-3 py-2 text-sm">
              <option value="">Assign Doctor</option>
              {doctors.map((d) => <option key={d._id} value={d._id}>{d.firstName} {d.lastName}</option>)}
            </select>
            <input name="roomNumber" value={form.roomNumber} onChange={handleChange} placeholder="Room Number" className="border rounded px-3 py-2 text-sm" />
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
