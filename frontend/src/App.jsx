import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastProvider } from "./context/ToastContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Login         from "./pages/Login";
import Register      from "./pages/Register";
import Dashboard     from "./pages/Dashboard";
import Students      from "./pages/Students";
import StudentProfile from "./pages/StudentProfile";
import Attendance    from "./pages/Attendance";
import Grades        from "./pages/Grades";
import Notices       from "./pages/Notices";
import NotFound      from "./pages/NotFound";

const P = ({ children }) => <ProtectedRoute>{children}</ProtectedRoute>;

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/"         element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected */}
          <Route path="/dashboard"    element={<P><Dashboard /></P>} />
          <Route path="/students"     element={<P><Students /></P>} />
          <Route path="/students/:id" element={<P><StudentProfile /></P>} />
          <Route path="/attendance"   element={<P><Attendance /></P>} />
          <Route path="/grades"       element={<P><Grades /></P>} />
          <Route path="/notices"      element={<P><Notices /></P>} />

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}
