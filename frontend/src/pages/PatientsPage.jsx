import React, { useEffect, useState } from 'react';
import Layout from '../components/common/Layout';
import { Card, Badge } from '../components/common/UI';
import PatientForm from '../components/patients/PatientForm';
import api from '../services/api';

const statusColor = { Admitted: 'blue', Discharged: 'gray', Outpatient: 'green', Critical: 'red' };

export default function PatientsPage() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');

  const load = () => {
    setLoading(true);
    api.get('/patients').then((res) => setPatients(res.data.data || [])).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this patient?')) return;
    await api.delete(`/patients/${id}`);
    load();
  };

  const filtered = patients.filter((p) =>
    `${p.firstName} ${p.lastName} ${p.patientId}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Patients</h1>
        <button onClick={() => { setEditing(null); setShowForm(true); }} className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-md text-sm">
          + Add Patient
        </button>
      </div>
      <Card>
        <input
          placeholder="Search by name or ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded px-3 py-2 text-sm w-full mb-4"
        />
        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="py-2">ID</th>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Blood</th>
                  <th>Doctor</th>
                  <th>Room</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p._id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="py-2">{p.patientId}</td>
                    <td>{p.firstName} {p.lastName}</td>
                    <td>{p.phone}</td>
                    <td>{p.bloodGroup}</td>
                    <td>{p.assignedDoctor ? `${p.assignedDoctor.firstName} ${p.assignedDoctor.lastName}` : '-'}</td>
                    <td>{p.roomNumber || '-'}</td>
                    <td><Badge color={statusColor[p.status]}>{p.status}</Badge></td>
                    <td className="text-right space-x-2">
                      <button onClick={() => { setEditing(p); setShowForm(true); }} className="text-brand-600 hover:underline">Edit</button>
                      <button onClick={() => handleDelete(p._id)} className="text-red-600 hover:underline">Delete</button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan="8" className="py-6 text-center text-gray-400">No patients found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      {showForm && (
        <PatientForm
          patient={editing}
          onClose={() => setShowForm(false)}
          onSaved={() => { setShowForm(false); load(); }}
        />
      )}
    </Layout>
  );
}
