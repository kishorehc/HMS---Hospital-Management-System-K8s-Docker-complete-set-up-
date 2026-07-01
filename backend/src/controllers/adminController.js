const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Room = require('../models/Room');
const Billing = require('../models/Billing');

exports.dashboard = async (req, res) => {
  try {
    const [totalPatients, activePatients, totalDoctors, totalRooms, occupiedRooms, bills] = await Promise.all([
      Patient.countDocuments(),
      Patient.countDocuments({ status: { $in: ['Admitted', 'Critical'] } }),
      Doctor.countDocuments({ status: 'Active' }),
      Room.countDocuments(),
      Room.countDocuments({ status: 'Occupied' }),
      Billing.find()
    ]);

    const totalRevenue = bills
      .filter((b) => b.paymentStatus === 'Paid')
      .reduce((sum, b) => sum + b.totalAmount, 0);

    const pendingRevenue = bills
      .filter((b) => b.paymentStatus !== 'Paid')
      .reduce((sum, b) => sum + b.totalAmount, 0);

    res.json({
      success: true,
      data: {
        totalPatients,
        activePatients,
        totalDoctors,
        totalRooms,
        occupiedRooms,
        roomOccupancyRate: totalRooms ? ((occupiedRooms / totalRooms) * 100).toFixed(1) : 0,
        totalRevenue,
        pendingRevenue,
        totalBills: bills.length
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.revenue = async (req, res) => {
  try {
    const bills = await Billing.find().sort({ billingDate: 1 });
    const byMonth = {};
    bills.forEach((b) => {
      const key = `${b.billingDate.getFullYear()}-${String(b.billingDate.getMonth() + 1).padStart(2, '0')}`;
      byMonth[key] = (byMonth[key] || 0) + b.totalAmount;
    });
    res.json({ success: true, data: byMonth });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.roomOccupancy = async (req, res) => {
  try {
    const rooms = await Room.find();
    const byType = {};
    rooms.forEach((r) => {
      byType[r.roomType] = byType[r.roomType] || { total: 0, occupied: 0 };
      byType[r.roomType].total += 1;
      if (r.status === 'Occupied') byType[r.roomType].occupied += 1;
    });
    res.json({ success: true, data: byType });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.overdueBills = async (req, res) => {
  try {
    const bills = await Billing.find({
      paymentStatus: { $in: ['Pending', 'Partially Paid', 'Overdue'] },
      dueDate: { $lt: new Date() }
    }).populate('patient', 'firstName lastName patientId');
    res.json({ success: true, count: bills.length, data: bills });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
