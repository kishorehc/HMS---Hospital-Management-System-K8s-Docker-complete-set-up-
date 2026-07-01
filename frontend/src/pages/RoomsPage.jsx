import React, { useEffect, useState } from 'react';
import Layout from '../components/common/Layout';
import { Card, Badge } from '../components/common/UI';
import RoomForm from '../components/rooms/RoomForm';
import api from '../services/api';

const statusColor = { Available: 'green', Occupied: 'red', Maintenance: 'yellow' };

export default function RoomsPage() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = () => {
    setLoading(true);
    api.get('/rooms').then((res) => setRooms(res.data.data || [])).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this room?')) return;
    await api.delete(`/rooms/${id}`);
    load();
  };

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Rooms</h1>
        <button onClick={() => { setEditing(null); setShowForm(true); }} className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-md text-sm">
          + Add Room
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? <p className="text-gray-500">Loading...</p> : rooms.map((r) => (
          <Card key={r._id}>
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="text-lg font-semibold text-gray-800">Room {r.roomNumber}</p>
                <p className="text-sm text-gray-500">Floor {r.floor} · {r.roomType}</p>
              </div>
              <Badge color={statusColor[r.status]}>{r.status}</Badge>
            </div>
            <p className="text-sm text-gray-600">Capacity: {r.capacity} · Occupancy: {r.currentOccupancy}</p>
            <p className="text-sm font-medium text-gray-800 mt-1">${r.pricePerDay}/day</p>
            <div className="flex justify-end gap-2 mt-3 text-sm">
              <button onClick={() => { setEditing(r); setShowForm(true); }} className="text-brand-600 hover:underline">Edit</button>
              <button onClick={() => handleDelete(r._id)} className="text-red-600 hover:underline">Delete</button>
            </div>
          </Card>
        ))}
        {!loading && rooms.length === 0 && <p className="text-gray-400">No rooms found</p>}
      </div>
      {showForm && (
        <RoomForm room={editing} onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); load(); }} />
      )}
    </Layout>
  );
}
