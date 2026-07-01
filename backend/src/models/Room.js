const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomNumber: { type: String, required: true, unique: true },
  floor: { type: Number, required: true },
  roomType: { type: String, enum: ['General', 'Semi-Private', 'Private', 'ICU', 'Emergency'] },
  capacity: { type: Number, required: true },
  currentOccupancy: { type: Number, default: 0 },
  pricePerDay: { type: Number, required: true },
  amenities: [{ type: String }],
  status: { type: String, enum: ['Available', 'Occupied', 'Maintenance'], default: 'Available' },
  currentPatient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient' }
}, { timestamps: true });

module.exports = mongoose.model('Room', roomSchema);
