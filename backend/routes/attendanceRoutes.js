const router = require("express").Router();
const { body, param } = require("express-validator");
const auth = require("../middleware/authMiddleware");
const validate = require("../middleware/validate");
const { markAttendance, getAttendanceByStudent, getAttendanceByDate, deleteAttendance } = require("../controllers/attendanceController");

router.post("/", auth, [
  body("studentId").isMongoId().withMessage("Invalid student ID"),
  body("date").matches(/^\d{4}-\d{2}-\d{2}$/).withMessage("Date must be YYYY-MM-DD"),
  body("status").isIn(["Present", "Absent", "Late"]).withMessage("Invalid status"),
], validate, markAttendance);

router.get("/student/:studentId", auth, [
  param("studentId").isMongoId().withMessage("Invalid student ID"),
], validate, getAttendanceByStudent);

router.get("/date/:date", auth, [
  param("date").matches(/^\d{4}-\d{2}-\d{2}$/).withMessage("Date must be YYYY-MM-DD"),
], validate, getAttendanceByDate);

router.delete("/:id", auth, [
  param("id").isMongoId().withMessage("Invalid ID"),
], validate, deleteAttendance);

module.exports = router;
