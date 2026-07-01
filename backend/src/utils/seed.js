require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/database');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Room = require('../models/Room');

const run = async () => {
  await connectDB();

  const adminExists = await User.findOne({ email: 'admin@hospital.com' });
  if (!adminExists) {
    await User.create({
      username: 'admin',
      email: 'admin@hospital.com',
      password: 'Admin@123',
      firstName: 'System',
      lastName: 'Admin',
      role: 'Admin',
      permissions: {
        canManagePatients: true,
        canManageDoctors: true,
        canManageRooms: true,
        canManageMedications: true,
        canManageBilling: true,
        canGenerateReports: true,
        canManageUsers: true
      }
    });
    console.log('Default admin created: admin@hospital.com / Admin@123');
  } else {
    console.log('Admin already exists, skipping.');
  }

  const doctorCount = await Doctor.countDocuments();
  if (doctorCount === 0) {
    await Doctor.create([
      {
        firstName: 'Sarah',
        lastName: 'Johnson',
        specialization: 'Cardiology',
        email: 'sarah.johnson@hospital.com',
        phone: '+1234567890',
        experience: 12,
        qualification: 'MD, FACC',
        department: 'Cardiology',
        availableDays: ['Monday', 'Wednesday', 'Friday'],
        consultationFee: 150
      },
      {
        firstName: 'Michael',
        lastName: 'Chen',
        specialization: 'Pediatrics',
        email: 'michael.chen@hospital.com',
        phone: '+1234567891',
        experience: 8,
        qualification: 'MD',
        department: 'Pediatrics',
        availableDays: ['Tuesday', 'Thursday'],
        consultationFee: 120
      }
    ]);
    console.log('Sample doctors created.');
  }

  const roomCount = await Room.countDocuments();
  if (roomCount === 0) {
    await Room.create([
      { roomNumber: '101', floor: 1, roomType: 'General', capacity: 2, pricePerDay: 100 },
      { roomNumber: '201', floor: 2, roomType: 'Private', capacity: 1, pricePerDay: 250 },
      { roomNumber: '301', floor: 3, roomType: 'ICU', capacity: 1, pricePerDay: 500 }
    ]);
    console.log('Sample rooms created.');
  }

  console.log('Seeding complete.');
  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
