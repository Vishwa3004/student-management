import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, User, CheckCircle, XCircle, Clock, Award } from "lucide-react";
import API from "../api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

const STATUS_ICON = { Present: CheckCircle, Absent: XCircle, Late: Clock };
const STATUS_COLOR = { Present: "#34d399", Absent: "#f87171", Late: "#fbbf24" };

const gradeLabel = (pct) => {
  if (pct >= 90) return { label: "A+", cls: "badge-green" };
  if (pct >= 75) return { label: "A",  cls: "badge-green" };
  if (pct >= 60) return { label: "B",  cls: "badge-blue" };
  if (pct >= 45) return { label: "C",  cls: "badge-amber" };
  return { label: "F", cls: "badge-red" };
};

export default function StudentProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get(`/profile/${id}`)
      .then((r) => setData(r.data))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading)
    return (
      <div className="flex" style={{ minHeight: "100vh", background: "var(--bg-base)" }}>
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <span className="spinner" style={{ width: 36, height: 36, borderWidth: 3 }} />
        </div>
      </div>
    );

  if (!data)
    return (
      <div className="flex" style={{ minHeight: "100vh", background: "var(--bg-base)" }}>
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <p style={{ color: "var(--text-muted)" }}>Student not found.</p>
        </div>
      </div>
    );

  const { student, attendance, grades } = data;
  const attPct = attendance.summary.percentage;
  const gradePct = grades.summary.percentage;
  const { label: gradeL, cls: gradeCls } = gradeLabel(gradePct);

  return (
    <div className="flex" style={{ minHeight: "100vh", background: "var(--bg-base)" }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="Student Profile" />
        <div className="p-6">

          {/* Back */}
          <button onClick={() => navigate("/students")}
            className="flex items-center gap-2 text-sm mb-5"
            style={{ color: "var(--text-muted)" }}>
            <ArrowLeft size={15} /> Back to Students
          </button>

          {/* Profile header */}
          <div className="card mb-5 flex items-center gap-5">
            <div className="flex items-center justify-center rounded-2xl text-3xl font-bold flex-shrink-0"
              style={{ background: "rgba(59,130,246,0.2)", color: "#60a5fa", width: 72, height: 72 }}>
              {student.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <h1 className="text-xl font-bold mb-1" style={{ color: "var(--text-primary)" }}>{student.name}</h1>
              <div className="flex flex-wrap gap-2">
                <span className="badge badge-blue">Roll: {student.rollNo}</span>
                <span className="badge badge-purple">{student.department}</span>
                <span className="badge badge-amber">Year {student.year}</span>
              </div>
            </div>
            {/* Quick stats */}
            <div className="flex gap-6">
              <div className="text-center">
                <p className="text-2xl font-bold" style={{ color: attPct >= 75 ? "#34d399" : "#f87171" }}>{attPct}%</p>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>Attendance</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold" style={{ color: gradePct >= 60 ? "#34d399" : "#f87171" }}>{gradePct}%</p>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>Academics</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold" style={{ color: "#60a5fa" }}>{gradeL}</p>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>Grade</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5">
            {/* Attendance */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Attendance</h2>
                <div className="flex gap-2">
                  <span className="badge badge-green">{attendance.summary.present} Present</span>
                  <span className="badge badge-red">{attendance.summary.absent} Absent</span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mb-4">
                <div className="flex justify-between text-xs mb-1">
                  <span style={{ color: "var(--text-muted)" }}>Attendance Rate</span>
                  <span style={{ color: attPct >= 75 ? "#34d399" : "#f87171" }}>{attPct}%</span>
                </div>
                <div className="rounded-full overflow-hidden" style={{ background: "var(--bg-elevated)", height: 8 }}>
                  <div className="h-full rounded-full transition-all"
                    style={{ width: `${attPct}%`, background: attPct >= 75 ? "linear-gradient(90deg,#10b981,#06b6d4)" : "linear-gradient(90deg,#ef4444,#f97316)" }} />
                </div>
                {attPct < 75 && (
                  <p className="text-xs mt-1" style={{ color: "#f87171" }}>⚠ Below 75% — attendance shortage</p>
                )}
              </div>

              {/* Recent records */}
              <div className="flex flex-col gap-1.5 max-h-52 overflow-y-auto">
                {attendance.records.length === 0 ? (
                  <p className="text-sm" style={{ color: "var(--text-muted)" }}>No attendance records</p>
                ) : attendance.records.slice(0, 15).map((r) => {
                  const Icon = STATUS_ICON[r.status];
                  return (
                    <div key={r._id} className="flex items-center justify-between py-1.5 px-2 rounded-lg"
                      style={{ background: "var(--bg-elevated)" }}>
                      <span className="text-xs" style={{ color: "var(--text-muted)" }}>{r.date}</span>
                      <div className="flex items-center gap-1.5">
                        <Icon size={13} style={{ color: STATUS_COLOR[r.status] }} />
                        <span className="text-xs font-medium" style={{ color: STATUS_COLOR[r.status] }}>{r.status}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Grades */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Academic Performance</h2>
                <span className={`badge ${gradeCls}`}>
                  <Award size={11} className="mr-1" />{gradePct}% — {gradeL}
                </span>
              </div>

              {grades.records.length === 0 ? (
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>No grades recorded</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {grades.records.map((g) => {
                    const pct = Math.round((g.marks / g.maxMarks) * 100);
                    const { label, cls } = gradeLabel(pct);
                    return (
                      <div key={g._id}>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <div className="flex items-center gap-2">
                            <span style={{ color: "var(--text-primary)" }} className="font-medium">{g.subject}</span>
                            <span className="badge badge-blue" style={{ fontSize: "0.65rem" }}>{g.examType}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span style={{ color: "var(--text-muted)" }}>{g.marks}/{g.maxMarks}</span>
                            <span className={`badge ${cls}`}>{label}</span>
                          </div>
                        </div>
                        <div className="rounded-full overflow-hidden" style={{ background: "var(--bg-elevated)", height: 6 }}>
                          <div className="h-full rounded-full"
                            style={{ width: `${pct}%`, background: pct >= 60 ? "linear-gradient(90deg,#10b981,#06b6d4)" : "linear-gradient(90deg,#ef4444,#f97316)" }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
