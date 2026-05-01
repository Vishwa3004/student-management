const Student = require("../models/Student");

exports.addStudent = async (req, res, next) => {
  try {
    const { name, rollNo, department, year } = req.body;

    const exists = await Student.findOne({ rollNo: rollNo.trim() });
    if (exists) return res.status(409).json({ msg: "Roll number already exists" });

    const student = await Student.create({ name, rollNo, department, year: Number(year) });
    res.status(201).json(student);
  } catch (err) {
    next(err);
  }
};

exports.getStudents = async (req, res, next) => {
  try {
    const students = await Student.find().sort({ _id: -1 }).lean();
    res.json(students);
  } catch (err) {
    next(err);
  }
};

exports.updateStudent = async (req, res, next) => {
  try {
    const { name, rollNo, department, year } = req.body;

    // Check duplicate rollNo on a different student
    const conflict = await Student.findOne({ rollNo: rollNo.trim(), _id: { $ne: req.params.id } });
    if (conflict) return res.status(409).json({ msg: "Roll number already in use" });

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      { name, rollNo, department, year: Number(year) },
      { new: true, runValidators: true }
    );
    if (!student) return res.status(404).json({ msg: "Student not found" });
    res.json(student);
  } catch (err) {
    next(err);
  }
};

exports.deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ msg: "Student not found" });
    res.json({ msg: "Student deleted successfully" });
  } catch (err) {
    next(err);
  }
};
