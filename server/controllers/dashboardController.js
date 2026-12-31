const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");

const getDashboardStats = async (req, res) => {
  try {
    const totalPatients = await Patient.countDocuments();
    const totalDoctors = await Doctor.countDocuments();
    const totalAppointments = await Appointment.countDocuments();

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const todaysAppointments = await Appointment.countDocuments({
      date: { $gte: todayStart, $lte: todayEnd },
    });

    const recentPatients = await Patient.find()
      .sort({ createdAt: -1 })
      .limit(5);

    const upcomingAppointments = await Appointment.find({
      date: { $gte: todayStart },
      status: "Booked",
    })
      .populate("patient", "name phone")
      .populate("doctor", "name specialization")
      .sort({ date: 1, time: 1 })
      .limit(5);

    const booked = await Appointment.countDocuments({ status: "Booked" });
    const completed = await Appointment.countDocuments({ status: "Completed" });
    const cancelled = await Appointment.countDocuments({ status: "Cancelled" });

    res.json({
      totalPatients,
      totalDoctors,
      totalAppointments,
      todaysAppointments,
      recentPatients,
      upcomingAppointments,
      appointmentStatus: { booked, completed, cancelled },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getDashboardStats };