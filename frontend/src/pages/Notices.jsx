import { useEffect, useState } from "react";
import { Plus, Trash2, Bell, AlertTriangle, Info, AlertCircle } from "lucide-react";
import API from "../api";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { useToast } from "../context/ToastContext";

const PRIORITY_META = {
  High:   { cls: "badge-red",   Icon: AlertCircle,   border: "rgba(239,68,68,0.25)" },
  Medium: { cls: "badge-amber", Icon: AlertTriangle,  border: "rgba(245,158,11,0.25)" },
  Low:    { cls: "badge-blue",  Icon: Info,           border: "rgba(59,130,246,0.2)" },
};

export default function Notices() {
  const [notices, setNotices] = useState([]);
  const [form, setForm] = useState({ title: "", content: "", priority: "Medium" });
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const toast = useToast();

  const fetchNotices = () => API.get("/notices").then((r) => setNotices(r.data));

  useEffect(() => { fetchNotices(); }, []);

  const post = async () => {
    if (!form.title.trim() || !form.content.trim()) {
      toast("Title and content are required", "error"); return;
    }
    setSaving(true);
    try {
      await API.post("/notices", form);
      setForm({ title: "", content: "", priority: "Medium" });
      toast("Notice posted", "success");
      fetchNotices();
    } catch {
      toast("Failed to post notice", "error");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    setDeletingId(id);
    try {
      await API.delete(`/notices/${id}`);
      toast("Notice deleted", "info");
      fetchNotices();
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
        <Navbar title="Notices" />
        <div className="p-6">

          {/* Post form */}
          <div className="card mb-6">
            <h2 className="text-sm font-semibold mb-4" style={{ color: "var(--text-primary)" }}>Post New Notice</h2>
            <div className="grid grid-cols-3 gap-3 mb-3">
              <input className="input" style={{ marginBottom: 0 }} placeholder="Notice title"
                value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <input className="input col-span-1" style={{ marginBottom: 0 }} placeholder="Content / description"
                value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
              <select className="input" style={{ marginBottom: 0 }} value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </div>
            <button onClick={post} disabled={saving}
              className="btn-primary flex items-center justify-center gap-2"
              style={{ width: "auto", padding: "0.5rem 1.25rem" }}>
              {saving ? <span className="spinner" /> : <><Plus size={15} /> Post Notice</>}
            </button>
          </div>

          {/* Notices list */}
          {notices.length === 0 ? (
            <div className="empty-state">
              <Bell size={40} className="mx-auto mb-3 opacity-30" />
              <p className="font-medium">No notices yet</p>
              <p className="text-sm mt-1">Post an announcement above.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {notices.map((n) => {
                const { cls, Icon, border } = PRIORITY_META[n.priority] || PRIORITY_META.Medium;
                return (
                  <div key={n._id} className="card flex items-start justify-between gap-4"
                    style={{ borderLeft: `3px solid ${border}` }}>
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className="flex items-center justify-center rounded-lg flex-shrink-0 mt-0.5"
                        style={{ background: "var(--bg-elevated)", width: 34, height: 34 }}>
                        <Icon size={16} style={{ color: "#60a5fa" }} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{n.title}</p>
                          <span className={`badge ${cls}`}>{n.priority}</span>
                        </div>
                        <p className="text-sm" style={{ color: "var(--text-muted)" }}>{n.content}</p>
                        <p className="text-xs mt-2" style={{ color: "var(--text-muted)" }}>
                          Posted by {n.postedBy} · {new Date(n.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </p>
                      </div>
                    </div>
                    <button onClick={() => remove(n._id)} disabled={deletingId === n._id} className="btn-sm btn-delete flex-shrink-0">
                      {deletingId === n._id ? <span className="spinner" style={{ width: 12, height: 12 }} /> : <Trash2 size={13} />}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
