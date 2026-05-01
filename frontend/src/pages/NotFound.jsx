import { useNavigate } from "react-router-dom";

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--bg-base)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: "1rem",
        textAlign: "center",
        padding: "2rem",
      }}
    >
      <p style={{ fontSize: "5rem", fontWeight: 800, color: "var(--border)", lineHeight: 1 }}>404</p>
      <h1 style={{ color: "var(--text-primary)", fontSize: "1.25rem", fontWeight: 700 }}>
        Page not found
      </h1>
      <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>
        The page you're looking for doesn't exist.
      </p>
      <button
        className="btn-primary"
        style={{ width: "auto", padding: "0.5rem 1.5rem" }}
        onClick={() => navigate("/dashboard")}
      >
        Go to Dashboard
      </button>
    </div>
  );
}
