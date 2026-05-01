import { LogOut, Bell } from "lucide-react";

export default function Navbar({ title = "Dashboard" }) {
  const name = (() => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return "Admin";
      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload.name || "Admin";
    } catch {
      return "Admin";
    }
  })();

  const logout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  return (
    <div
      className="flex justify-between items-center px-6 py-3.5"
      style={{
        background: "var(--bg-surface)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <h1 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
        {title}
      </h1>

      <div className="flex items-center gap-3">
        <button
          className="flex items-center justify-center rounded-lg"
          style={{ background: "var(--bg-elevated)", border: "1px solid var(--border)", width: 34, height: 34 }}
        >
          <Bell size={15} style={{ color: "var(--text-muted)" }} />
        </button>

        <div className="flex items-center gap-2.5">
          <div
            className="flex items-center justify-center rounded-full text-xs font-bold"
            style={{ background: "rgba(59,130,246,0.25)", color: "#60a5fa", width: 32, height: 32 }}
          >
            {name.charAt(0).toUpperCase()}
          </div>
          <span className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
            {name}
          </span>
        </div>

        <button
          onClick={logout}
          className="flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg"
          style={{ background: "rgba(239,68,68,0.1)", color: "#f87171", border: "1px solid rgba(239,68,68,0.2)" }}
        >
          <LogOut size={14} />
          Logout
        </button>
      </div>
    </div>
  );
}
