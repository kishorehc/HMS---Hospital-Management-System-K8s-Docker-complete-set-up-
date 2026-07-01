import React, { useState, useEffect } from 'react';
import api from '../../services/api';

export default function BillingForm({ onClose, onSaved }) {
  const [patients, setPatients] = useState([]);
  const [patient, setPatient] = useState('');
  const [items, setItems] = useState([{ description: '', quantity: 1, unitPrice: 0, category: 'Consultation' }]);
  const [tax, setTax] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/patients').then((res) => setPatients(res.data.data || []));
  }, []);

  const updateItem = (idx, field, value) => {
    const next = [...items];
    next[idx][field] = field === 'quantity' || field === 'unitPrice' ? Number(value) : value;
    setItems(next);
  };

  const addItem = () => setItems([...items, { description: '', quantity: 1, unitPrice: 0, category: 'Other' }]);
  const removeItem = (idx) => setItems(items.filter((_, i) => i !== idx));

  const subtotal = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
  const total = subtotal + Number(tax) - Number(discount);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        patient,
        items: items.map((i) => ({ ...i, totalPrice: i.quantity * i.unitPrice })),
        subtotal,
        tax: Number(tax),
        discount: Number(discount),
        totalAmount: total,
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
      };
      await api.post('/billing', payload);
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create bill');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="px-5 py-4 border-b flex justify-between items-center">
          <h2 className="font-semibold text-gray-800">Generate Bill</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <select value={patient} onChange={(e) => setPatient(e.target.value)} required className="border rounded px-3 py-2 text-sm w-full">
            <option value="">Select Patient</option>
            {patients.map((p) => <option key={p._id} value={p._id}>{p.firstName} {p.lastName} ({p.patientId})</option>)}
          </select>

          <div className="space-y-2">
            {items.map((it, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  className="col-span-4 border rounded px-2 py-1.5 text-sm"
                  placeholder="Description"
                  value={it.description}
                  onChange={(e) => updateItem(idx, 'description', e.target.value)}
                  required
                />
                <select
                  className="col-span-3 border rounded px-2 py-1.5 text-sm"
                  value={it.category}
                  onChange={(e) => updateItem(idx, 'category', e.target.value)}
                >
                  {['Consultation', 'Medication', 'Room', 'Surgery', 'Lab Test', 'Other'].map((c) => <option key={c}>{c}</option>)}
                </select>
                <input
                  type="number" min="1"
                  className="col-span-2 border rounded px-2 py-1.5 text-sm"
                  value={it.quantity}
                  onChange={(e) => updateItem(idx, 'quantity', e.target.value)}
                />
                <input
                  type="number" min="0"
                  className="col-span-2 border rounded px-2 py-1.5 text-sm"
                  value={it.unitPrice}
                  onChange={(e) => updateItem(idx, 'unitPrice', e.target.value)}
                />
                <button type="button" onClick={() => removeItem(idx)} className="col-span-1 text-red-500 text-sm">✕</button>
              </div>
            ))}
            <button type="button" onClick={addItem} className="text-brand-600 text-sm hover:underline">+ Add Item</button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Tax</label>
              <input type="number" value={tax} onChange={(e) => setTax(e.target.value)} className="border rounded px-3 py-2 text-sm w-full" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Discount</label>
              <input type="number" value={discount} onChange={(e) => setDiscount(e.target.value)} className="border rounded px-3 py-2 text-sm w-full" />
            </div>
          </div>

          <div className="text-right text-sm">
            <p className="text-gray-500">Subtotal: ${subtotal.toFixed(2)}</p>
            <p className="text-lg font-semibold text-gray-800">Total: ${total.toFixed(2)}</p>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm rounded-md border">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 text-sm rounded-md bg-brand-600 text-white disabled:opacity-50">
              {saving ? 'Saving...' : 'Generate Bill'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
