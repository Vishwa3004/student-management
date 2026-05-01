const Student = require("../models/Student");
const Attendance = require("../models/Attendance");
const Grade = require("../models/Grade");

exports.getStudentProfile = async (req, res, next) => {
  try {
    const [student, attendance, grades] = await Promise.all([
      Student.findById(req.params.id).lean(),
      Attendance.find({ student: req.params.id }).sort({ date: -1 }).lean(),
      Grade.find({ student: req.params.id }).sort({ createdAt: -1 }).lean(),
    ]);

    if (!student) return res.status(404).json({ msg: "Student not found" });

    const attTotal   = attendance.length;
    const attPresent = attendance.filter((a) => a.status === "Present").length;
    const attAbsent  = attendance.filter((a) => a.status === "Absent").length;
    const attLate    = attendance.filter((a) => a.status === "Late").length;

    const totalMarks = grades.reduce((s, g) => s + g.marks, 0);
    const maxMarks   = grades.reduce((s, g) => s + g.maxMarks, 0);

    res.json({
      student,
      attendance: {
        records: attendance,
        summary: {
          total: attTotal,
          present: attPresent,
          absent: attAbsent,
          late: attLate,
          percentage: attTotal ? Math.round((attPresent / attTotal) * 100) : 0,
        },
      },
      grades: {
        records: grades,
        summary: {
          totalMarks,
          maxMarks,
          percentage: maxMarks ? Math.round((totalMarks / maxMarks) * 100) : 0,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};
