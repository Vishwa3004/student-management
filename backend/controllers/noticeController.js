const Notice = require("../models/Notice");

exports.createNotice = async (req, res, next) => {
  try {
    const { title, content, priority } = req.body;
    const notice = await Notice.create({
      title,
      content,
      priority,
      postedBy: req.user.name || "Admin",
    });
    res.status(201).json(notice);
  } catch (err) {
    next(err);
  }
};

exports.getNotices = async (req, res, next) => {
  try {
    const notices = await Notice.find().sort({ createdAt: -1 }).lean();
    res.json(notices);
  } catch (err) {
    next(err);
  }
};

exports.deleteNotice = async (req, res, next) => {
  try {
    const notice = await Notice.findByIdAndDelete(req.params.id);
    if (!notice) return res.status(404).json({ msg: "Notice not found" });
    res.json({ msg: "Deleted" });
  } catch (err) {
    next(err);
  }
};
