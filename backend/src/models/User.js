const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  userId: { type: String, unique: true },
  username: { type: String, required: true, unique: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  role: {
    type: String,
    enum: ['Admin', 'Doctor', 'Nurse', 'Receptionist', 'Lab Technician'],
    required: true
  },
  phone: { type: String },
  department: { type: String },
  permissions: {
    canManagePatients: { type: Boolean, default: false },
    canManageDoctors: { type: Boolean, default: false },
    canManageRooms: { type: Boolean, default: false },
    canManageMedications: { type: Boolean, default: false },
    canManageBilling: { type: Boolean, default: false },
    canGenerateReports: { type: Boolean, default: false },
    canManageUsers: { type: Boolean, default: false }
  },
  lastLogin: { type: Date },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' }
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.userId) {
    this.userId = 'U' + Date.now().toString().slice(-8);
  }
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 10);
  }
  next();
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
