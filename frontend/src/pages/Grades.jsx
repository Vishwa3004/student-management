import { useEffect, useState } from "react";
import { Plus, Trash2, Award } from "lucide-react";
import API from "../api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { useToast } from "../context/ToastContext";

const EXAM_TYPES = ["Internal", "External", "Practical"];

const gradeLabel = (pct) => {
  if (pct >= 90) return { label: "A+", cls: "badge-green" };
  if (pct >= 75) return { label: "A",  cls: "badge-green" };
  if (pct >= 60) return { label: "B",  cls: "badge-blue" };
  if (pct >= 45) return { label: "C",  cls: "badge-amber" };
  return { label: "F", cls: "badge-red" };
};

const EMPTY = { studentId: "", subject: "", marks: "", maxMarks: "100", examType: "Internal" };

export default function Grades() {
  const [students, setStudents] = useState([]);
  const [grades, setGrades] = useState([]);
  const [summary, setSummary] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [filterStudent, setFilterStudent] = useState("");
  const toast = useToast();

  useEffect(() => {
    API.get("/students").then((r) => setStudents(r.data));
  }, []);

  useEffect(() => {
    if (!filterStudent) { setGrades([]); setSummary(null); return; }
    API.get(`/grades/student/${filterStudent}`).then((r) => {
      setGrades(r.data.grades);
      setSummary(r.data.summary);
    });
  }, [filterStudent]);

  const addGrade = async () => {
    if (!form.studentId || !form.subject || form.marks === "" || !form.maxMarks) {
      toast("All fields are required", "error"); return;
    }
    if (Number(form.marks) > Number(form.maxMarks)) {
      toast("Marks cannot exceed max marks", "error"); return;
    }
    setSaving(true);
    try {
      await API.post("/grades", { ...form, marks: Number(form.marks), maxMarks: Number(form.maxMarks) });
      toast("Grade added", "success");
      setForm(EMPTY);
      if (filterStudent === form.studentId) {
        const r = await API.get(`/grades/student/${filterStudent}`);
        setGrades(r.data.grades); setSummary(r.data.summary);
      }
    } catch (e) {
      toast(e.response?.data?.msg || "Failed to add grade", "error");
    } finally {
      setSaving(false);
    }
  };

  const deleteGrade = async (id) => {
    setDeletingId(id);
    try {
      await API.delete(`/grades/${id}`);
      toast("Grade deleted", "info");
      const r = await API.get(`/grades/student/${filterStudent}`);
      setGrades(r.data.grades); setSummary(r.data.summary);
    } catch {
      toast("Failed to delete", "error");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="flex" style={{ minHeight: "100vh", background: "var(--bg-base)" }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="Grades" />
        <div className="p-6">

          {/* Add Grade */}
          <div className="card mb-5">
            <h2 className="text-sm font-semibold mb-4" style={{ color: "var(--text-primary)" }}>Add Grade</h2>
            <div className="grid grid-cols-5 gap-3 mb-3">
              <select className="input" style={{ marginBottom: 0 }} value={form.studentId}
                onChange={(e) => setForm({ ...form, studentId: e.target.value })}>
                <option value="">Select Student</option>
                {students.map((s) => <option key={s._id} value={s._id}>{s.name} ({s.rollNo})</option>)}
              </select>
              <input className="input" style={{ marginBottom: 0 }} placeholder="Subject"
                value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
              <input className="input" style={{ marginBottom: 0 }} placeholder="Marks" type="number" min="0"
                value={form.marks} onChange={(e) => setForm({ ...form, marks: e.target.value })} />
              <input className="input" style={{ marginBottom: 0 }} placeholder="Max Marks" type="number" min="1"
                value={form.maxMarks} onChange={(e) => setForm({ ...form, maxMarks: e.target.value })} />
              <select className="input" style={{ marginBottom: 0 }} value={form.examType}
                onChange={(e) => setForm({ ...form, examType: e.target.value })}>
                {EXAM_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <button onClick={addGrade} disabled={saving}
              className="btn-primary flex items-center justify-center gap-2"
              style={{ width: "auto", padding: "0.5rem 1.25rem" }}>
              {saving ? <span className="spinner" /> : <><Plus size={15} /> Add Grade</>}
            </button>
          </div>

          {/* View by student */}
          <div className="flex items-center gap-3 mb-4">
            <select className="input" style={{ width: 260, marginBottom: 0 }}
              value={filterStudent} onChange={(e) => setFilterStudent(e.target.value)}>
              <option value="">— View grades for student —</option>
              {students.map((s) => <option key={s._id} value={s._id}>{s.name} ({s.rollNo})</option>)}
            </select>
            {summary && (
              <div className="flex gap-3">
                <span className="badge badge-blue">{summary.totalMarks}/{summary.maxMarks} marks</span>
                <span className={`badge ${gradeLabel(summary.percentage).cls}`}>
                  <Award size={11} className="mr-1" />{summary.percentage}% — {gradeLabel(summary.percentage).label}
                </span>
              </div>
            )}
          </div>

          {filterStudent && (
            <div className="card" style={{ padding: 0, overflow: "hidden" }}>
              <div className="px-5 py-3.5" style={{ borderBottom: "1px solid var(--border)" }}>
                <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Grade Records</h2>
              </div>
              {grades.length === 0 ? (
                <div className="empty-state">
                  <Award size={36} className="mx-auto mb-3 opacity-30" />
                  <p className="font-medium">No grades recorded yet</p>
                </div>
              ) : (
                <table className="w-full">
                  <thead>
                    <tr style={{ background: "var(--bg-elevated)" }}>
                      {["Subject", "Exam Type", "Marks", "Max", "Percentage", "Grade", ""].map((h) => (
                        <th key={h} className="text-left px-5 py-3 text-xs font-semibold"
                          style={{ color: "var(--text-muted)", letterSpacing: "0.05em" }}>{h.toUpperCase()}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {grades.map((g) => {
                      const pct = Math.round((g.marks / g.maxMarks) * 100);
                      const { label, cls } = gradeLabel(pct);
                      return (
                        <tr key={g._id} className="table-row">
                          <td className="px-5 py-3 text-sm font-medium" style={{ color: "var(--text-primary)" }}>{g.subject}</td>
                          <td className="px-5 py-3"><span className="badge badge-blue">{g.examType}</span></td>
                          <td className="px-5 py-3 text-sm" style={{ color: "var(--text-primary)" }}>{g.marks}</td>
                          <td className="px-5 py-3 text-sm" style={{ color: "var(--text-muted)" }}>{g.maxMarks}</td>
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-2">
                              <div className="rounded-full overflow-hidden" style={{ background: "var(--bg-elevated)", height: 6, width: 60 }}>
                                <div className="h-full rounded-full" style={{ width: `${pct}%`, background: pct >= 60 ? "var(--success)" : "var(--danger)" }} />
                              </div>
                              <span className="text-xs" style={{ color: "var(--text-muted)" }}>{pct}%</span>
                            </div>
                          </td>
                          <td className="px-5 py-3"><span className={`badge ${cls}`}>{label}</span></td>
                          <td className="px-5 py-3">
                            <button onClick={() => deleteGrade(g._id)} disabled={deletingId === g._id} className="btn-sm btn-delete">
                              {deletingId === g._id ? <span className="spinner" style={{ width: 12, height: 12 }} /> : <Trash2 size={12} />}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
