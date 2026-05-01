const mongoose = require("mongoose");

const noticeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true, trim: true },
    priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
    postedBy: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notice", noticeSchema);
