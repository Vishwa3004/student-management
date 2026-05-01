const Grade = require("../models/Grade");

exports.addGrade = async (req, res, next) => {
  try {
    const { studentId, subject, marks, maxMarks, examType } = req.body;
    if (Number(marks) > Number(maxMarks))
      return res.status(400).json({ msg: "Marks cannot exceed max marks" });

    const grade = await Grade.create({
      student: studentId,
      subject,
      marks: Number(marks),
      maxMarks: Number(maxMarks),
      examType,
    });
    res.status(201).json(grade);
  } catch (err) {
    next(err);
  }
};

exports.getGradesByStudent = async (req, res, next) => {
  try {
    const grades = await Grade.find({ student: req.params.studentId })
      .sort({ createdAt: -1 })
      .lean();
    const totalMarks = grades.reduce((s, g) => s + g.marks, 0);
    const maxTotal   = grades.reduce((s, g) => s + g.maxMarks, 0);
    const percentage = maxTotal ? Math.round((totalMarks / maxTotal) * 100) : 0;
    res.json({ grades, summary: { totalMarks, maxTotal, percentage } });
  } catch (err) {
    next(err);
  }
};

exports.updateGrade = async (req, res, next) => {
  try {
    const { subject, marks, maxMarks, examType } = req.body;
    if (Number(marks) > Number(maxMarks))
      return res.status(400).json({ msg: "Marks cannot exceed max marks" });

    const grade = await Grade.findByIdAndUpdate(
      req.params.id,
      { subject, marks: Number(marks), maxMarks: Number(maxMarks), examType },
      { new: true, runValidators: true }
    );
    if (!grade) return res.status(404).json({ msg: "Grade not found" });
    res.json(grade);
  } catch (err) {
    next(err);
  }
};

exports.deleteGrade = async (req, res, next) => {
  try {
    const grade = await Grade.findByIdAndDelete(req.params.id);
    if (!grade) return res.status(404).json({ msg: "Grade not found" });
    res.json({ msg: "Deleted" });
  } catch (err) {
    next(err);
  }
};
