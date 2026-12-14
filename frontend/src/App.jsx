import Home from "./pages/Home";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import TeacherRegister from "./pages/auth/TeacherRegister";
import StudentRegister from "./pages/auth/StudentRegister";
import ProtectedRoute from "./components/auth/ProtectedRoute";

import DashboardLayout from "./layouts/DashboardLayout";
import Dashboard from "./pages/dashboard/Dashboard";
import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import StudentDashboard from "./pages/student/StudentDashboard";

import Students from "./pages/students/Students";
import Teachers from "./pages/teachers/Teachers";
import TeacherApplications from "./pages/teachers/TeacherApplications";
import StudentApplications from "./pages/teachers/StudentApplications";
import Courses from "./pages/courses/Courses";
import Batches from "./pages/batches/Batches";
import Attendance from "./pages/attendance/Attendance";
import Fees from "./pages/fees/Fees";
import Payments from "./pages/payments/Payments";
import Exams from "./pages/exams/Exams";
import Results from "./pages/results/Results";
import Enrollments from "./pages/enrollments/Enrollments";
import AIChat from "./pages/ai-chat/AIChat";

const adminRoles = ["center_admin", "super_admin"];
const teacherRoles = ["teacher"];
const studentRoles = ["student"];

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/teacher-register" element={<TeacherRegister />} />
        <Route path="/student-register" element={<StudentRegister />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<ProtectedRoute allowedRoles={adminRoles}><Dashboard /></ProtectedRoute>} />
            <Route path="/teacher-dashboard" element={<ProtectedRoute allowedRoles={teacherRoles}><TeacherDashboard /></ProtectedRoute>} />
            <Route path="/student-dashboard" element={<ProtectedRoute allowedRoles={studentRoles}><StudentDashboard /></ProtectedRoute>} />

            <Route path="/attendance" element={<ProtectedRoute allowedRoles={[...adminRoles, ...teacherRoles]}><Attendance /></ProtectedRoute>} />
            <Route path="/students" element={<ProtectedRoute allowedRoles={adminRoles}><Students /></ProtectedRoute>} />
            <Route path="/teachers" element={<ProtectedRoute allowedRoles={adminRoles}><Teachers /></ProtectedRoute>} />
            <Route path="/teacher-applications" element={<ProtectedRoute allowedRoles={adminRoles}><TeacherApplications /></ProtectedRoute>} />
            <Route path="/student-applications" element={<ProtectedRoute allowedRoles={adminRoles}><StudentApplications /></ProtectedRoute>} />
            <Route path="/courses" element={<ProtectedRoute allowedRoles={adminRoles}><Courses /></ProtectedRoute>} />
            <Route path="/batches" element={<ProtectedRoute allowedRoles={adminRoles}><Batches /></ProtectedRoute>} />
            <Route path="/fees" element={<ProtectedRoute allowedRoles={adminRoles}><Fees /></ProtectedRoute>} />
            <Route path="/payments" element={<ProtectedRoute allowedRoles={adminRoles}><Payments /></ProtectedRoute>} />
            <Route path="/exams" element={<ProtectedRoute allowedRoles={adminRoles}><Exams /></ProtectedRoute>} />
            <Route path="/results" element={<ProtectedRoute allowedRoles={adminRoles}><Results /></ProtectedRoute>} />
            <Route path="/enrollments" element={<ProtectedRoute allowedRoles={adminRoles}><Enrollments /></ProtectedRoute>} />
            <Route path="/ai-chat" element={<ProtectedRoute allowedRoles={adminRoles}><AIChat /></ProtectedRoute>} />
          </Route>
        </Route>

        <Route path="/" element={<Home />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
