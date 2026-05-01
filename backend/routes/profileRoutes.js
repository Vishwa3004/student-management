const router = require("express").Router();
const { param } = require("express-validator");
const auth = require("../middleware/authMiddleware");
const validate = require("../middleware/validate");
const { getStudentProfile } = require("../controllers/profileController");

router.get("/:id", auth, [
  param("id").isMongoId().withMessage("Invalid student ID"),
], validate, getStudentProfile);

module.exports = router;
