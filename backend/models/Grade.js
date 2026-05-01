const mongoose = require("mongoose");

const gradeSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    subject: { type: String, required: true, trim: true },
    marks: { type: Number, required: true, min: 0 },
    maxMarks: { type: Number, required: true, min: 1, default: 100 },
    examType: { type: String, enum: ["Internal", "External", "Practical"], default: "Internal" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Grade", gradeSchema);
