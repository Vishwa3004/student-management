const router = require("express").Router();
const { body } = require("express-validator");
const auth = require("../middleware/authMiddleware");
const validate = require("../middleware/validate");
const { addStudent, getStudents, updateStudent, deleteStudent } = require("../controllers/studentController");

const DEPARTMENTS = ["Computer", "IT", "ENTC", "Mechanical"];

const studentRules = [
  body("name").trim().notEmpty().withMessage("Name is required").isLength({ max: 100 }),
  body("rollNo").trim().notEmpty().withMessage("Roll number is required").isLength({ max: 20 }),
  body("department").isIn(DEPARTMENTS).withMessage("Invalid department"),
  body("year").isInt({ min: 1, max: 4 }).withMessage("Year must be between 1 and 4"),
];

router.get("/",      auth, getStudents);
router.post("/",     auth, studentRules, validate, addStudent);
router.put("/:id",   auth, studentRules, validate, updateStudent);
router.delete("/:id",auth, deleteStudent);

module.exports = router;
