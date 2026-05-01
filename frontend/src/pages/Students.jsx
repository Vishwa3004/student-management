import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, X, Users, Download, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { useToast } from "../context/ToastContext";

const DEPARTMENTS = ["Computer", "IT", "ENTC", "Mechanical"];
const YEARS = [1, 2, 3, 4];

const DEPT_COLORS = {
  Computer: "badge-blue",
  IT: "badge-green",
  ENTC: "badge-amber",
  Mechanical: "badge-purple",
};

const EMPTY_FORM = { name: "", rollNo: "", department: "", year: "" };

export default function Students() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState("");
  const [filterYear, setFilterYear] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const toast = useToast();
  const navigate = useNavigate();

  const fetchStudents = async () => {
    try {
      const res = await API.get("/students");
      setStudents(res.data);
    } catch {
      toast("Failed to load students", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStudents(); }, []);

  const validate = (f) => {
    if (!f.name.trim()) return "Name is required";
    if (!f.rollNo.trim()) return "Roll number is required";
    if (!f.department) return "Department is required";
    if (!f.year) return "Year is required";
    return null;
  };

  const addStudent = async () => {
    const err = validate(form);
    if (err) { toast(err, "error"); return; }
    setSaving(true);
    try {
      await API.post("/students", form);
      setForm(EMPTY_FORM);
      toast("Student added successfully", "success");
      fetchStudents();
    } catch (e) {
      toast(e.response?.data?.msg || "Failed to add student", "error");
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (student) => {
    setForm({ name: student.name, rollNo: student.rollNo, department: student.department, year: student.year });
    setEditId(student._id);
    setShowModal(true);
  };

  const updateStudent = async () => {
    const err = validate(form);
    if (err) { toast(err, "error"); return; }
    setSaving(true);
    try {
      await API.put(`/students/${editId}`, form);
      setShowModal(false);
      toast("Student updated successfully", "success");
      fetchStudents();
    } catch (e) {
      toast(e.response?.data?.msg || "Failed to update student", "error");
    } finally {
      setSaving(false);
    }
  };

  const deleteStudent = async (id) => {
    setDeletingId(id);
    try {
      await API.delete(`/students/${id}`);
      toast("Student deleted", "info");
      fetchStudents();
    } catch {
      toast("Failed to delete student", "error");
    } finally {
      setDeletingId(null);
    }
  };

  const exportCSV = () => {
    const rows = [
      ["Name", "Roll No", "Department", "Year"],
      ...filtered.map((s) => [s.name, s.rollNo, s.department, s.year]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "students.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast("CSV exported", "success");
  };

  const filtered = students.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) &&
      (filterDept ? s.department === filterDept : true) &&
      (filterYear ? s.year == filterYear : true)
  );

  const inputStyle = { paddingLeft: "0.85rem" };

  return (
    <div className="flex" style={{ minHeight: "100vh", background: "var(--bg-base)" }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="Students" />

        <div className="p-6 flex-1">
          {/* Add Student Form */}
          <div className="card mb-5">
            <h2 className="text-sm font-semibold mb-4" style={{ color: "var(--text-primary)" }}>
              Add New Student
            </h2>
            <div className="grid grid-cols-4 gap-3 mb-3">
              <input className="input" style={{ ...inputStyle, marginBottom: 0 }} placeholder="Full Name"
                value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input className="input" style={{ ...inputStyle, marginBottom: 0 }} placeholder="Roll Number"
                value={form.rollNo} onChange={(e) => setForm({ ...form, rollNo: e.target.value })} />
              <select className="input" style={{ ...inputStyle, marginBottom: 0 }} value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}>
                <option value="">Select Department</option>
                {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
              </select>
              <select className="input" style={{ ...inputStyle, marginBottom: 0 }} value={form.year}
                onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}>
                <option value="">Select Year</option>
                {YEARS.map((y) => <option key={y} value={y}>Year {y}</option>)}
              </select>
            </div>
            <button onClick={addStudent} disabled={saving}
              className="btn-primary flex items-center justify-center gap-2"
              style={{ width: "auto", padding: "0.5rem 1.25rem" }}>
              {saving ? <span className="spinner" /> : <><Plus size={15} /> Add Student</>}
            </button>
          </div>

          {/* Filters + Export */}
          <div className="flex gap-3 mb-4">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)", marginTop: "-1px" }} />
              <input className="input" style={{ paddingLeft: "2.2rem", marginBottom: 0 }} placeholder="Search by name…"
                value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <select className="input" style={{ width: 180, marginBottom: 0 }} value={filterDept}
              onChange={(e) => setFilterDept(e.target.value)}>
              <option value="">All Departments</option>
              {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
            </select>
            <select className="input" style={{ width: 140, marginBottom: 0 }} value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}>
              <option value="">All Years</option>
              {YEARS.map((y) => <option key={y} value={y}>Year {y}</option>)}
            </select>
            <button onClick={exportCSV}
              className="btn-sm flex items-center gap-1.5 flex-shrink-0"
              style={{ background: "rgba(16,185,129,0.12)", color: "#34d399", border: "1px solid rgba(16,185,129,0.25)", padding: "0 1rem" }}>
              <Download size={14} /> Export CSV
            </button>
          </div>

          {/* Table */}
          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <div className="flex items-center justify-between px-5 py-3.5" style={{ borderBottom: "1px solid var(--border)" }}>
              <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Student Records</h2>
              <span className="badge badge-blue">{filtered.length} students</span>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-16">
                <span className="spinner" style={{ width: 28, height: 28, borderWidth: 3 }} />
              </div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <Users size={40} className="mx-auto mb-3 opacity-30" />
                <p className="font-medium">No students found</p>
                <p className="text-sm mt-1">Try adjusting your filters or add a new student.</p>
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr style={{ background: "var(--bg-elevated)" }}>
                    {["Student", "Roll No", "Department", "Year", "Actions"].map((h) => (
                      <th key={h} className="text-left px-5 py-3 text-xs font-semibold"
                        style={{ color: "var(--text-muted)", letterSpacing: "0.05em" }}>
                        {h.toUpperCase()}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((s) => (
                    <tr key={s._id} className="table-row">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="flex items-center justify-center rounded-full text-xs font-bold flex-shrink-0"
                            style={{ background: "rgba(59,130,246,0.2)", color: "#60a5fa", width: 32, height: 32 }}>
                            {s.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{s.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-sm" style={{ color: "var(--text-muted)" }}>{s.rollNo}</td>
                      <td className="px-5 py-3.5">
                        <span className={`badge ${DEPT_COLORS[s.department] || "badge-blue"}`}>{s.department}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="badge badge-purple">Year {s.year}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <button onClick={() => navigate(`/students/${s._id}`)} className="btn-sm"
                            style={{ background: "rgba(139,92,246,0.12)", color: "#a78bfa", border: "1px solid rgba(139,92,246,0.2)" }}>
                            <Eye size={12} className="inline mr-1" />Profile
                          </button>
                          <button onClick={() => openEdit(s)} className="btn-sm btn-edit">
                            <Pencil size={12} className="inline mr-1" />Edit
                          </button>
                          <button onClick={() => deleteStudent(s._id)} disabled={deletingId === s._id} className="btn-sm btn-delete">
                            {deletingId === s._id
                              ? <span className="spinner" style={{ width: 12, height: 12 }} />
                              : <><Trash2 size={12} className="inline mr-1" />Delete</>}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {showModal && (
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-box">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>Edit Student</h2>
              <button onClick={() => setShowModal(false)} style={{ color: "var(--text-muted)" }}><X size={18} /></button>
            </div>

            <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-muted)" }}>Full Name</label>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />

            <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-muted)" }}>Roll Number</label>
            <input className="input" value={form.rollNo} onChange={(e) => setForm({ ...form, rollNo: e.target.value })} />

            <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-muted)" }}>Department</label>
            <select className="input" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
              <option value="">Select Department</option>
              {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
            </select>

            <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-muted)" }}>Year</label>
            <select className="input" value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}>
              <option value="">Select Year</option>
              {YEARS.map((y) => <option key={y} value={y}>Year {y}</option>)}
            </select>

            <div className="flex gap-2.5 mt-5">
              <button onClick={updateStudent} disabled={saving}
                className="btn-primary flex items-center justify-center gap-2" style={{ flex: 1 }}>
                {saving ? <span className="spinner" /> : "Save Changes"}
              </button>
              <button onClick={() => setShowModal(false)} className="btn-sm"
                style={{ flex: 1, background: "var(--bg-elevated)", color: "var(--text-muted)", border: "1px solid var(--border)", padding: "0.6rem" }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
