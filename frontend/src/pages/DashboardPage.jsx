import React, { useEffect, useState } from 'react';
import Layout from '../components/common/Layout';
import { StatCard, Card } from '../components/common/UI';
import api from '../services/api';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/dashboard')
      .then((res) => setStats(res.data.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard'));
  }, []);

  return (
    <Layout>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>
      {error && <p className="text-red-600 mb-4">{error}</p>}
      {!stats ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard label="Total Patients" value={stats.totalPatients} icon="🧑‍⚕️" />
            <StatCard label="Active Patients" value={stats.activePatients} icon="🛏️" accent="bg-green-600" />
            <StatCard label="Active Doctors" value={stats.totalDoctors} icon="👨‍⚕️" accent="bg-purple-600" />
            <StatCard label="Room Occupancy" value={`${stats.roomOccupancyRate}%`} icon="🏨" accent="bg-amber-600" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card title="Revenue Summary">
              <p className="text-sm text-gray-500">Total Revenue (Paid)</p>
              <p className="text-2xl font-bold text-green-600 mb-3">${stats.totalRevenue.toLocaleString()}</p>
              <p className="text-sm text-gray-500">Pending Revenue</p>
              <p className="text-xl font-semibold text-amber-600">${stats.pendingRevenue.toLocaleString()}</p>
            </Card>
            <Card title="Rooms">
              <p className="text-sm text-gray-500">Total Rooms</p>
              <p className="text-2xl font-bold text-gray-800 mb-3">{stats.totalRooms}</p>
              <p className="text-sm text-gray-500">Occupied</p>
              <p className="text-xl font-semibold text-red-600">{stats.occupiedRooms}</p>
            </Card>
            <Card title="Billing">
              <p className="text-sm text-gray-500">Total Bills Generated</p>
              <p className="text-2xl font-bold text-gray-800">{stats.totalBills}</p>
            </Card>
          </div>
        </>
      )}
    </Layout>
  );
}
