import { Navigate } from "react-router-dom";

function isTokenValid() {
  try {
    const token = localStorage.getItem("token");
    if (!token) return false;
    const payload = JSON.parse(atob(token.split(".")[1]));
    // exp is in seconds, Date.now() is in ms
    return payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

export default function ProtectedRoute({ children }) {
  if (!isTokenValid()) {
    localStorage.removeItem("token");
    return <Navigate to="/" replace />;
  }
  return children;
}
