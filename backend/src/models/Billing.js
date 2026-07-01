const mongoose = require('mongoose');

const billingSchema = new mongoose.Schema({
  billingId: { type: String, unique: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  invoiceNumber: { type: String, unique: true },
  items: [{
    description: { type: String, required: true },
    quantity: { type: Number, required: true },
    unitPrice: { type: Number, required: true },
    totalPrice: { type: Number, required: true },
    category: { type: String, enum: ['Consultation', 'Medication', 'Room', 'Surgery', 'Lab Test', 'Other'] }
  }],
  subtotal: { type: Number, required: true },
  tax: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  totalAmount: { type: Number, required: true },
  paymentStatus: { type: String, enum: ['Pending', 'Paid', 'Partially Paid', 'Overdue'], default: 'Pending' },
  paymentMethod: { type: String, enum: ['Cash', 'Credit Card', 'Debit Card', 'Insurance', 'Bank Transfer'] },
  insuranceClaim: {
    provider: String,
    policyNumber: String,
    coverageAmount: Number,
    claimStatus: { type: String, enum: ['Pending', 'Approved', 'Rejected'] }
  },
  billingDate: { type: Date, default: Date.now },
  dueDate: { type: Date },
  paidDate: { type: Date },
  generatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notes: { type: String }
}, { timestamps: true });

billingSchema.pre('save', function (next) {
  if (!this.billingId) this.billingId = 'B' + Date.now().toString().slice(-8);
  if (!this.invoiceNumber) this.invoiceNumber = 'INV' + Date.now().toString().slice(-10);
  next();
});

module.exports = mongoose.model('Billing', billingSchema);
