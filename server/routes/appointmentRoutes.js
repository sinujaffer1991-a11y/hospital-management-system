const { protect } = require("../middleware/authMiddleware");
const express = require("express");
const router = express.Router();
router.use(protect);
const {
  createAppointment,
  getAppointments,
  getAppointmentById,
  updateAppointment,
  deleteAppointment,
} = require("../controllers/appointmentController");

router.route("/").post(createAppointment).get(getAppointments);
router
  .route("/:id")
  .get(getAppointmentById)
  .put(updateAppointment)
  .delete(deleteAppointment);

module.exports = router;