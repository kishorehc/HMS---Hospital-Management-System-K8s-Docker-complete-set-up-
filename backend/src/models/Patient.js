const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  patientId: { type: String, unique: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  dateOfBirth: { type: Date, required: true },
  gender: { type: String, enum: ['Male', 'Female', 'Other'] },
  bloodGroup: { type: String, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
  address: {
    street: String, city: String, state: String, zipCode: String, country: String
  },
  emergencyContact: {
    name: String, relationship: String, phone: String
  },
  assignedDoctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
  roomNumber: { type: String },
  diagnosis: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Diagnosis' }],
  medications: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Medication' }],
  admissionDate: { type: Date, default: Date.now },
  dischargeDate: { type: Date },
  status: { type: String, enum: ['Admitted', 'Discharged', 'Outpatient', 'Critical'], default: 'Admitted' }
}, { timestamps: true });

patientSchema.pre('save', function (next) {
  if (!this.patientId) this.patientId = 'P' + Date.now().toString().slice(-8);
  next();
});

module.exports = mongoose.model('Patient', patientSchema);
