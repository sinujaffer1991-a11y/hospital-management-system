const { protect } = require("../middleware/authMiddleware");
const express = require("express");
const router = express.Router();
router.use(protect);
const {
  createDoctor,
  getDoctors,
  getDoctorById,
  updateDoctor,
  deleteDoctor,
} = require("../controllers/doctorController");

router.route("/").post(createDoctor).get(getDoctors);
router.route("/:id").get(getDoctorById).put(updateDoctor).delete(deleteDoctor);

module.exports = router;