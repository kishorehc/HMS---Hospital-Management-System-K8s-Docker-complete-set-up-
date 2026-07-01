const mongoose = require('mongoose');

const diagnosisSchema = new mongoose.Schema({
  diagnosisId: { type: String, unique: true },
  diagnosisName: { type: String, required: true },
  description: { type: String },
  severity: { type: String, enum: ['Mild', 'Moderate', 'Severe', 'Critical'] },
  symptoms: [{ type: String }],
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  diagnosisDate: { type: Date, default: Date.now },
  status: { type: String, enum: ['Active', 'Resolved', 'Chronic'], default: 'Active' },
  notes: { type: String }
}, { timestamps: true });

diagnosisSchema.pre('save', function (next) {
  if (!this.diagnosisId) this.diagnosisId = 'DX' + Date.now().toString().slice(-8);
  next();
});

module.exports = mongoose.model('Diagnosis', diagnosisSchema);
