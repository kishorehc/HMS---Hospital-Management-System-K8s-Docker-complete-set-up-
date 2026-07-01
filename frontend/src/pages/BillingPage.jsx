import React, { useEffect, useState } from 'react';
import Layout from '../components/common/Layout';
import { Card, Badge } from '../components/common/UI';
import BillingForm from '../components/billing/BillingForm';
import api from '../services/api';

const statusColor = { Paid: 'green', Pending: 'yellow', 'Partially Paid': 'blue', Overdue: 'red' };

export default function BillingPage() {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const load = () => {
    setLoading(true);
    api.get('/billing').then((res) => setBills(res.data.data || [])).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handlePay = async (id) => {
    await api.post(`/billing/${id}/pay`, { paymentMethod: 'Cash' });
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this bill?')) return;
    await api.delete(`/billing/${id}`);
    load();
  };

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Billing</h1>
        <button onClick={() => setShowForm(true)} className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-md text-sm">
          + Generate Bill
        </button>
      </div>
      <Card>
        {loading ? <p className="text-gray-500">Loading...</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="py-2">Invoice</th><th>Patient</th><th>Total</th><th>Status</th><th>Date</th><th></th>
                </tr>
              </thead>
              <tbody>
                {bills.map((b) => (
                  <tr key={b._id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="py-2">{b.invoiceNumber}</td>
                    <td>{b.patient ? `${b.patient.firstName} ${b.patient.lastName}` : '-'}</td>
                    <td>${b.totalAmount.toFixed(2)}</td>
                    <td><Badge color={statusColor[b.paymentStatus]}>{b.paymentStatus}</Badge></td>
                    <td>{new Date(b.billingDate).toLocaleDateString()}</td>
                    <td className="text-right space-x-2">
                      {b.paymentStatus !== 'Paid' && (
                        <button onClick={() => handlePay(b._id)} className="text-green-600 hover:underline">Mark Paid</button>
                      )}
                      <button onClick={() => handleDelete(b._id)} className="text-red-600 hover:underline">Delete</button>
                    </td>
                  </tr>
                ))}
                {bills.length === 0 && <tr><td colSpan="6" className="py-6 text-center text-gray-400">No bills found</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      {showForm && (
        <BillingForm onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); load(); }} />
      )}
    </Layout>
  );
}
