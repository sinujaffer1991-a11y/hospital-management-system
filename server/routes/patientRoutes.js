const { protect } = require("../middleware/authMiddleware");
const express = require("express");
const router = express.Router();
router.use(protect);
const {
  createPatient,
  getPatients,
  getPatientById,
  updatePatient,
  deletePatient,
} = require("../controllers/patientController");

router.route("/").post(createPatient).get(getPatients);
router.route("/:id").get(getPatientById).put(updatePatient).delete(deletePatient);

module.exports = router;