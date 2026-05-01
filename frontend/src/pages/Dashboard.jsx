import { useEffect, useState } from "react";
import { Users, BookOpen, Calendar, TrendingUp, Bell, AlertCircle, AlertTriangle, Info } from "lucide-react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

const DEPT_COLORS = {
  Computer: "badge-blue", IT: "badge-green", ENTC: "badge-amber", Mechanical: "badge-purple",
};

const PRIORITY_META = {
  High:   { cls: "badge-red",   Icon: AlertCircle },
  Medium: { cls: "badge-amber", Icon: AlertTriangle },
  Low:    { cls: "badge-blue",  Icon: Info },
};

export default function Dashboard() {
  const [students, setStudents] = useState([]);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([API.get("/students"), API.get("/notices")])
      .then(([s, n]) => { setStudents(s.data); setNotices(n.data); })
      .finally(() => setLoading(false));
  }, []);

  const total = students.length;
  const deptCount = students.reduce((a, s) => { a[s.department] = (a[s.department] || 0) + 1; return a; }, {});
  const yearCount = students.reduce((a, s) => { a[s.year] = (a[s.year] || 0) + 1; return a; }, {});
  const recent = [...students].slice(0, 5);

  const stats = [
    { label: "Total Students", value: total,                          Icon: Users,      color: "blue",   sub: "Enrolled" },
    { label: "Departments",    value: Object.keys(deptCount).length,  Icon: BookOpen,   color: "green",  sub: "Active" },
    { label: "Year Groups",    value: Object.keys(yearCount).length,  Icon: Calendar,   color: "amber",  sub: "Levels" },
    { label: "Year 4 Students",value: yearCount[4] || 0,              Icon: TrendingUp, color: "purple", sub: "Final year" },
  ];

  return (
    <div className="flex" style={{ minHeight: "100vh", background: "var(--bg-base)" }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title="Dashboard" />
        <div className="p-6 flex-1">

          {/* Stat Cards */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            {stats.map(({ label, value, Icon, color, sub }) => (
              <div key={label} className={`stat-card ${color}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium mb-1" style={{ color: "var(--text-muted)" }}>{label}</p>
                    <p className="text-3xl font-bold" style={{ color: "var(--text-primary)" }}>{loading ? "—" : value}</p>
                    <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>{sub}</p>
                  </div>
                  <div className="flex items-center justify-center rounded-lg"
                    style={{ background: "var(--bg-elevated)", width: 38, height: 38 }}>
                    <Icon size={18} style={{ color: "#60a5fa" }} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-4">
            {/* Department Breakdown */}
            <div className="card">
              <h2 className="text-sm font-semibold mb-4" style={{ color: "var(--text-primary)" }}>By Department</h2>
              {loading ? <p className="text-sm" style={{ color: "var(--text-muted)" }}>Loading…</p>
                : Object.keys(deptCount).length === 0 ? <p className="text-sm" style={{ color: "var(--text-muted)" }}>No data yet</p>
                : (
                  <div className="flex flex-col gap-3">
                    {Object.entries(deptCount).map(([dept, count]) => (
                      <div key={dept}>
                        <div className="flex justify-between text-xs mb-1">
                          <span style={{ color: "var(--text-primary)" }}>{dept}</span>
                          <span style={{ color: "var(--text-muted)" }}>{count} / {total}</span>
                        </div>
                        <div className="rounded-full overflow-hidden" style={{ background: "var(--bg-elevated)", height: 6 }}>
                          <div className="h-full rounded-full"
                            style={{ width: `${(count / total) * 100}%`, background: "linear-gradient(90deg,#3b82f6,#6366f1)" }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
            </div>

            {/* Recent Students */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>Recent Students</h2>
                <button onClick={() => navigate("/students")} className="text-xs" style={{ color: "#60a5fa" }}>View all</button>
              </div>
              {loading ? <p className="text-sm" style={{ color: "var(--text-muted)" }}>Loading…</p>
                : recent.length === 0 ? <p className="text-sm" style={{ color: "var(--text-muted)" }}>No students yet</p>
                : (
                  <div className="flex flex-col gap-2.5">
                    {recent.map((s) => (
                      <div key={s._id} className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="flex items-center justify-center rounded-full text-xs font-bold flex-shrink-0"
                            style={{ background: "rgba(59,130,246,0.2)", color: "#60a5fa", width: 30, height: 30 }}>
                            {s.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-medium leading-tight" style={{ color: "var(--text-primary)" }}>{s.name}</p>
                            <p className="text-xs" style={{ color: "var(--text-muted)" }}>{s.rollNo}</p>
                          </div>
                        </div>
                        <span className={`badge ${DEPT_COLORS[s.department] || "badge-blue"}`}>{s.department}</span>
                      </div>
                    ))}
                  </div>
                )}
            </div>

            {/* Notices */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  <Bell size={14} className="inline mr-1.5" />Notices
                </h2>
                <button onClick={() => navigate("/notices")} className="text-xs" style={{ color: "#60a5fa" }}>Manage</button>
              </div>
              {loading ? <p className="text-sm" style={{ color: "var(--text-muted)" }}>Loading…</p>
                : notices.length === 0 ? <p className="text-sm" style={{ color: "var(--text-muted)" }}>No notices posted</p>
                : (
                  <div className="flex flex-col gap-2.5">
                    {notices.slice(0, 4).map((n) => {
                      const { cls, Icon } = PRIORITY_META[n.priority] || PRIORITY_META.Medium;
                      return (
                        <div key={n._id} className="flex items-start gap-2.5 p-2.5 rounded-lg"
                          style={{ background: "var(--bg-elevated)" }}>
                          <Icon size={14} style={{ color: "#60a5fa", flexShrink: 0, marginTop: 1 }} />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium truncate" style={{ color: "var(--text-primary)" }}>{n.title}</p>
                            <p className="text-xs truncate mt-0.5" style={{ color: "var(--text-muted)" }}>{n.content}</p>
                          </div>
                          <span className={`badge ${cls} flex-shrink-0`} style={{ fontSize: "0.65rem" }}>{n.priority}</span>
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
