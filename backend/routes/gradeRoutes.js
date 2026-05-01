const router = require("express").Router();
const { body, param } = require("express-validator");
const auth = require("../middleware/authMiddleware");
const validate = require("../middleware/validate");
const { addGrade, getGradesByStudent, updateGrade, deleteGrade } = require("../controllers/gradeController");

const gradeRules = [
  body("subject").trim().notEmpty().withMessage("Subject is required").isLength({ max: 100 }),
  body("marks").isFloat({ min: 0 }).withMessage("Marks must be a non-negative number"),
  body("maxMarks").isFloat({ min: 1 }).withMessage("Max marks must be at least 1"),
  body("examType").isIn(["Internal", "External", "Practical"]).withMessage("Invalid exam type"),
];

router.post("/", auth, [
  body("studentId").isMongoId().withMessage("Invalid student ID"),
  ...gradeRules,
], validate, addGrade);

router.get("/student/:studentId", auth, [
  param("studentId").isMongoId().withMessage("Invalid student ID"),
], validate, getGradesByStudent);

router.put("/:id", auth, [
  param("id").isMongoId().withMessage("Invalid ID"),
  ...gradeRules,
], validate, updateGrade);

router.delete("/:id", auth, [
  param("id").isMongoId().withMessage("Invalid ID"),
], validate, deleteGrade);

module.exports = router;
