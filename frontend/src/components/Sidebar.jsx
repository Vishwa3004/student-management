import { NavLink } from "react-router-dom";
import { LayoutDashboard, Users, GraduationCap, CalendarCheck, Award, Bell } from "lucide-react";

const links = [
  { to: "/dashboard",  label: "Dashboard",  Icon: LayoutDashboard },
  { to: "/students",   label: "Students",   Icon: Users },
  { to: "/attendance", label: "Attendance", Icon: CalendarCheck },
  { to: "/grades",     label: "Grades",     Icon: Award },
  { to: "/notices",    label: "Notices",    Icon: Bell },
];

export default function Sidebar() {
  return (
    <div className="w-60 flex-shrink-0 flex flex-col"
      style={{ background: "var(--bg-surface)", borderRight: "1px solid var(--border)", minHeight: "100vh" }}>

      {/* Logo */}
      <div className="px-5 py-5 flex items-center gap-2.5" style={{ borderBottom: "1px solid var(--border)" }}>
        <div className="flex items-center justify-center rounded-lg"
          style={{ background: "rgba(59,130,246,0.2)", width: 36, height: 36 }}>
          <GraduationCap size={20} color="#60a5fa" />
        </div>
        <div>
          <p className="font-bold text-sm leading-tight" style={{ color: "var(--text-primary)" }}>EduTrack</p>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>Student Records</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-1 p-3 flex-1">
        <p className="text-xs font-semibold px-2 mb-1 mt-2"
          style={{ color: "var(--text-muted)", letterSpacing: "0.08em" }}>MAIN MENU</p>
        {links.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to}
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4" style={{ borderTop: "1px solid var(--border)" }}>
        <p className="text-xs text-center" style={{ color: "var(--text-muted)" }}>EduTrack v1.0</p>
      </div>
    </div>
  );
}
