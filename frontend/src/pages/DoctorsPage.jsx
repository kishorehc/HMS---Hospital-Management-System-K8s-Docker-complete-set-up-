import React, { useEffect, useState } from 'react';
import Layout from '../components/common/Layout';
import { Card, Badge } from '../components/common/UI';
import DoctorForm from '../components/doctors/DoctorForm';
import api from '../services/api';

const statusColor = { Active: 'green', Inactive: 'gray', 'On Leave': 'yellow' };

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = () => {
    setLoading(true);
    api.get('/doctors').then((res) => setDoctors(res.data.data || [])).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this doctor?')) return;
    await api.delete(`/doctors/${id}`);
    load();
  };

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Doctors</h1>
        <button onClick={() => { setEditing(null); setShowForm(true); }} className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-md text-sm">
          + Add Doctor
        </button>
      </div>
      <Card>
        {loading ? <p className="text-gray-500">Loading...</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="py-2">ID</th><th>Name</th><th>Specialization</th><th>Phone</th><th>Fee</th><th>Status</th><th></th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((d) => (
                  <tr key={d._id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="py-2">{d.doctorId}</td>
                    <td>Dr. {d.firstName} {d.lastName}</td>
                    <td>{d.specialization}</td>
                    <td>{d.phone}</td>
                    <td>${d.consultationFee || '-'}</td>
                    <td><Badge color={statusColor[d.status]}>{d.status}</Badge></td>
                    <td className="text-right space-x-2">
                      <button onClick={() => { setEditing(d); setShowForm(true); }} className="text-brand-600 hover:underline">Edit</button>
                      <button onClick={() => handleDelete(d._id)} className="text-red-600 hover:underline">Delete</button>
                    </td>
                  </tr>
                ))}
                {doctors.length === 0 && <tr><td colSpan="7" className="py-6 text-center text-gray-400">No doctors found</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      {showForm && (
        <DoctorForm doctor={editing} onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); load(); }} />
      )}
    </Layout>
  );
}
