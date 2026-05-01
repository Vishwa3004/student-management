import { useEffect, useState } from "react";
import { CheckCircle, XCircle, Clock, Save, Calendar } from "lucide-react";
import API from "../api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { useToast } from "../context/ToastContext";

const STATUS_STYLES = {
  Present: { cls: "badge-green", Icon: CheckCircle },
  Absent:  { cls: "badge-red",   Icon: XCircle },
  Late:    { cls: "badge-amber", Icon: Clock },
};

export default function Attendance() {
  const [students, setStudents] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [statusMap, setStatusMap] = useState({});
  const [existing, setExisting] = useState([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  useEffect(() => {
    API.get("/students").then((r) => setStudents(r.data));
  }, []);

  useEffect(() => {
    if (!date) return;
    setLoading(true);
    API.get(`/attendance/date/${date}`)
      .then((r) => {
        setExisting(r.data);
        const map = {};
        r.data.forEach((rec) => { map[rec.student._id] = rec.status; });
        setStatusMap(map);
      })
      .finally(() => setLoading(false));
  }, [date]);

  const toggle = (id, status) =>
    setStatusMap((m) => ({ ...m, [id]: m[id] === status ? undefined : status }));

  const saveAll = async () => {
    const entries = Object.entries(statusMap).filter(([, s]) => s);
    if (!entries.length) { toast("No attendance marked", "error"); return; }
    setSaving(true);
    try {
      await Promise.all(
        entries.map(([studentId, status]) =>
          API.post("/attendance", { studentId, date, status })
        )
      );
      toast(`Attendance saved for ${entries.length} student(s)`, "success");
    } catch {
      toast("Failed to save attendance", "error");
    } finally {
      setSaving(false);
    }
  };

  const presentCount = Object.values(statusMap).filter((s) => s === "Present").length;
  const absentCount  = Object.values(statusMap).filter((s) => s === "Absent").length;
  const lateCount    = Object.values(statusMap).filter((s) => s === "Late").length;

  return (
    <div className="flex" style={{ minHeight: "100vh", background: "var(--bg-base)" }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="Attendance" />
        <div className="p-6">

          {/* Header row */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)", marginTop: "-1px" }} />
                <input
                  type="date"
                  className="input"
                  style={{ paddingLeft: "2.2rem", marginBottom: 0, width: 180 }}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <span className="badge badge-green">{presentCount} Present</span>
                <span className="badge badge-red">{absentCount} Absent</span>
                <span className="badge badge-amber">{lateCount} Late</span>
              </div>
            </div>
            <button
              onClick={saveAll}
              disabled={saving}
              className="btn-primary flex items-center gap-2"
              style={{ width: "auto", padding: "0.5rem 1.25rem" }}
            >
              {saving ? <span className="spinner" /> : <><Save size={15} /> Save Attendance</>}
            </button>
          </div>

          {/* Quick mark all */}
          <div className="flex gap-2 mb-4">
            <button
              className="btn-sm btn-edit"
              onClick={() => {
                const m = {};
                students.forEach((s) => { m[s._id] = "Present"; });
                setStatusMap(m);
              }}
            >
              Mark All Present
            </button>
            <button
              className="btn-sm btn-delete"
              onClick={() => {
                const m = {};
                students.forEach((s) => { m[s._id] = "Absent"; });
                setStatusMap(m);
              }}
            >
              Mark All Absent
            </button>
            <button
              className="btn-sm"
              style={{ background: "rgba(245,158,11,0.15)", color: "#fbbf24" }}
              onClick={() => setStatusMap({})}
            >
              Clear All
            </button>
          </div>

          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <div className="flex items-center justify-between px-5 py-3.5" style={{ borderBottom: "1px solid var(--border)" }}>
              <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                Mark Attendance — {date}
              </h2>
              <span className="badge badge-blue">{students.length} students</span>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-16">
                <span className="spinner" style={{ width: 28, height: 28, borderWidth: 3 }} />
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr style={{ background: "var(--bg-elevated)" }}>
                    {["Student", "Roll No", "Dept", "Year", "Status"].map((h) => (
                      <th key={h} className="text-left px-5 py-3 text-xs font-semibold" style={{ color: "var(--text-muted)", letterSpacing: "0.05em" }}>
                        {h.toUpperCase()}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => {
                    const current = statusMap[s._id];
                    return (
                      <tr key={s._id} className="table-row">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2.5">
                            <div className="flex items-center justify-center rounded-full text-xs font-bold flex-shrink-0"
                              style={{ background: "rgba(59,130,246,0.2)", color: "#60a5fa", width: 30, height: 30 }}>
                              {s.name.charAt(0).toUpperCase()}
                            </div>
                            <span className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{s.name}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3 text-sm" style={{ color: "var(--text-muted)" }}>{s.rollNo}</td>
                        <td className="px-5 py-3 text-sm" style={{ color: "var(--text-muted)" }}>{s.department}</td>
                        <td className="px-5 py-3 text-sm" style={{ color: "var(--text-muted)" }}>Year {s.year}</td>
                        <td className="px-5 py-3">
                          <div className="flex gap-2">
                            {["Present", "Absent", "Late"].map((st) => {
                              const { Icon } = STATUS_STYLES[st];
                              const active = current === st;
                              return (
                                <button
                                  key={st}
                                  onClick={() => toggle(s._id, st)}
                                  className="btn-sm flex items-center gap-1"
                                  style={{
                                    background: active
                                      ? st === "Present" ? "rgba(16,185,129,0.25)" : st === "Absent" ? "rgba(239,68,68,0.25)" : "rgba(245,158,11,0.25)"
                                      : "var(--bg-elevated)",
                                    color: active
                                      ? st === "Present" ? "#34d399" : st === "Absent" ? "#f87171" : "#fbbf24"
                                      : "var(--text-muted)",
                                    border: `1px solid ${active
                                      ? st === "Present" ? "rgba(16,185,129,0.4)" : st === "Absent" ? "rgba(239,68,68,0.4)" : "rgba(245,158,11,0.4)"
                                      : "var(--border)"}`,
                                  }}
                                >
                                  <Icon size={12} />{st}
                                </button>
                              );
                            })}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
