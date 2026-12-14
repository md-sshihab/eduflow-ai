import { useEffect, useState } from "react";
import { GraduationCap, Mail, Phone, CalendarDays, UserRound } from "lucide-react";
import api from "../../services/api";

export default function StudentDashboard() {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/students/me")
      .then((response) => setStudent(response.data))
      .catch((err) => setError(err.response?.data?.detail || "Could not load your student profile."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-center text-slate-500">Loading your dashboard...</div>;
  if (error) return <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</div>;

  const details = [
    { label: "Student ID", value: student?.student_id || "Not assigned" },
    { label: "Email", value: student?.email || "N/A", icon: Mail },
    { label: "Phone", value: student?.phone || "N/A", icon: Phone },
    { label: "Date of Birth", value: student?.date_of_birth || "N/A", icon: CalendarDays },
    { label: "Guardian", value: student?.guardian_name || "N/A", icon: UserRound },
    { label: "Guardian Phone", value: student?.guardian_phone || "N/A", icon: Phone },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">My Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Welcome back, {student?.full_name || "Student"}.</p>
      </div>

      <div className="rounded-2xl bg-indigo-600 p-6 text-white">
        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-white/15 p-3"><GraduationCap size={32} /></div>
          <div>
            <p className="text-sm text-indigo-100">Student Portal</p>
            <h2 className="text-2xl font-bold">{student?.full_name}</h2>
            <p className="mt-1 text-sm text-indigo-100">Your registration is active.</p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-white p-6">
        <h2 className="mb-5 text-lg font-semibold text-slate-800">My Profile</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {details.map((item) => {
            const Icon = item.icon || UserRound;
            return (
              <div key={item.label} className="flex items-start gap-3">
                <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600"><Icon size={18} /></div>
                <div>
                  <p className="text-xs text-slate-500">{item.label}</p>
                  <p className="mt-1 font-medium text-slate-800">{item.value}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
