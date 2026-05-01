import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { GraduationCap, User, Mail, Lock } from "lucide-react";
import API from "../api";
import { useToast } from "../context/ToastContext";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      toast("Please fill in all fields", "error");
      return;
    }
    if (form.password.length < 6) {
      toast("Password must be at least 6 characters", "error");
      return;
    }
    setLoading(true);
    try {
      await API.post("/auth/register", form);
      toast("Account created! Please sign in.", "success");
      navigate("/");
    } catch (err) {
      toast(err.response?.data?.msg || "Registration failed", "error");
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { key: "name", label: "Full Name", type: "text", placeholder: "John Doe", Icon: User },
    { key: "email", label: "Email", type: "email", placeholder: "you@example.com", Icon: Mail },
    { key: "password", label: "Password", type: "password", placeholder: "Min. 6 characters", Icon: Lock },
  ];

  return (
    <div className="flex h-screen items-center justify-center" style={{ background: "var(--bg-base)" }}>
      <div className="auth-card">
        <div className="flex flex-col items-center mb-7">
          <div
            className="flex items-center justify-center rounded-xl mb-3"
            style={{ background: "rgba(59,130,246,0.15)", width: 52, height: 52 }}
          >
            <GraduationCap size={26} color="#60a5fa" />
          </div>
          <h1 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>
            Create Account
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            Join EduTrack today
          </p>
        </div>

        <form onSubmit={submit}>
          {fields.map(({ key, label, type, placeholder, Icon }) => (
            <div key={key}>
              <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-muted)" }}>
                {label}
              </label>
              <div className="relative">
                <Icon size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)", marginTop: "-6px" }} />
                <input
                  className="input"
                  style={{ paddingLeft: "2.2rem" }}
                  type={type}
                  placeholder={placeholder}
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                />
              </div>
            </div>
          ))}

          <button type="submit" className="btn-primary mt-2" disabled={loading}>
            {loading ? <span className="spinner" /> : "Create Account"}
          </button>
        </form>

        <p className="mt-4 text-sm text-center" style={{ color: "var(--text-muted)" }}>
          Already have an account?{" "}
          <Link to="/" style={{ color: "#60a5fa" }} className="font-medium">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
