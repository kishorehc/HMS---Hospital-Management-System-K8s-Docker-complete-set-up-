const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  doctorId: { type: String, unique: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  specialization: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  experience: { type: Number },
  qualification: { type: String },
  department: { type: String },
  availableDays: [{ type: String, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] }],
  consultationFee: { type: Number },
  patients: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Patient' }],
  status: { type: String, enum: ['Active', 'Inactive', 'On Leave'], default: 'Active' }
}, { timestamps: true });

doctorSchema.pre('save', function (next) {
  if (!this.doctorId) this.doctorId = 'D' + Date.now().toString().slice(-8);
  next();
});

module.exports = mongoose.model('Doctor', doctorSchema);
