const mongoose = require('mongoose');

const medicationSchema = new mongoose.Schema({
  medicationId: { type: String, unique: true },
  medicationName: { type: String, required: true },
  genericName: { type: String },
  category: { type: String },
  dosage: { type: String },
  frequency: { type: String },
  route: { type: String, enum: ['Oral', 'Intravenous', 'Topical', 'Inhalation', 'Subcutaneous'] },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  prescribedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date },
  status: { type: String, enum: ['Active', 'Completed', 'Discontinued'], default: 'Active' },
  sideEffects: [{ type: String }],
  instructions: { type: String },
  pharmacy: { type: String }
}, { timestamps: true });

medicationSchema.pre('save', function (next) {
  if (!this.medicationId) this.medicationId = 'M' + Date.now().toString().slice(-8);
  next();
});

module.exports = mongoose.model('Medication', medicationSchema);
