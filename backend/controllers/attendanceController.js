const Attendance = require("../models/Attendance");

exports.markAttendance = async (req, res, next) => {
  try {
    const { studentId, date, status } = req.body;
    const record = await Attendance.findOneAndUpdate(
      { student: studentId, date },
      { status },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    res.json(record);
  } catch (err) {
    next(err);
  }
};

exports.getAttendanceByStudent = async (req, res, next) => {
  try {
    const records = await Attendance.find({ student: req.params.studentId })
      .sort({ date: -1 })
      .lean();
    const total   = records.length;
    const present = records.filter((r) => r.status === "Present").length;
    const absent  = records.filter((r) => r.status === "Absent").length;
    const late    = records.filter((r) => r.status === "Late").length;
    const percentage = total ? Math.round((present / total) * 100) : 0;
    res.json({ records, summary: { total, present, absent, late, percentage } });
  } catch (err) {
    next(err);
  }
};

exports.getAttendanceByDate = async (req, res, next) => {
  try {
    const records = await Attendance.find({ date: req.params.date })
      .populate("student", "name rollNo department year")
      .lean();
    res.json(records);
  } catch (err) {
    next(err);
  }
};

exports.deleteAttendance = async (req, res, next) => {
  try {
    const record = await Attendance.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ msg: "Record not found" });
    res.json({ msg: "Deleted" });
  } catch (err) {
    next(err);
  }
};
