const router = require("express").Router();
const { body, param } = require("express-validator");
const auth = require("../middleware/authMiddleware");
const validate = require("../middleware/validate");
const { createNotice, getNotices, deleteNotice } = require("../controllers/noticeController");

router.post("/", auth, [
  body("title").trim().notEmpty().withMessage("Title is required").isLength({ max: 200 }),
  body("content").trim().notEmpty().withMessage("Content is required").isLength({ max: 2000 }),
  body("priority").isIn(["Low", "Medium", "High"]).withMessage("Invalid priority"),
], validate, createNotice);

router.get("/", auth, getNotices);

router.delete("/:id", auth, [
  param("id").isMongoId().withMessage("Invalid ID"),
], validate, deleteNotice);

module.exports = router;
