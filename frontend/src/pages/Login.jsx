import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { GraduationCap, Mail, Lock } from "lucide-react";
import API from "../api";
import { useToast } from "../context/ToastContext";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast("Please fill in all fields", "error");
      return;
    }
    setLoading(true);
    try {
      const res = await API.post("/auth/login", form);
      localStorage.setItem("token", res.data.token);
      toast("Welcome back!", "success");
      navigate("/dashboard");
    } catch (err) {
      toast(err.response?.data?.msg || "Login failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="flex h-screen items-center justify-center"
      style={{ background: "var(--bg-base)" }}
    >
      <div className="auth-card">
        {/* Header */}
        <div className="flex flex-col items-center mb-7">
          <div
            className="flex items-center justify-center rounded-xl mb-3"
            style={{ background: "rgba(59,130,246,0.15)", width: 52, height: 52 }}
          >
            <GraduationCap size={26} color="#60a5fa" />
          </div>
          <h1 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>
            EduTrack
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            Sign in to your account
          </p>
        </div>

        <form onSubmit={submit}>
          <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-muted)" }}>
            Email
          </label>
          <div className="relative mb-0">
            <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)", marginTop: "-6px" }} />
            <input
              className="input"
              style={{ paddingLeft: "2.2rem", marginBottom: "1rem" }}
              placeholder="you@example.com"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-muted)" }}>
            Password
          </label>
          <div className="relative">
            <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)", marginTop: "-6px" }} />
            <input
              className="input"
              style={{ paddingLeft: "2.2rem" }}
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>

          <button type="submit" className="btn-primary mt-2" disabled={loading}>
            {loading ? <span className="spinner" /> : "Sign In"}
          </button>
        </form>

        <p className="mt-4 text-sm text-center" style={{ color: "var(--text-muted)" }}>
          Don't have an account?{" "}
          <Link to="/register" style={{ color: "#60a5fa" }} className="font-medium">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
