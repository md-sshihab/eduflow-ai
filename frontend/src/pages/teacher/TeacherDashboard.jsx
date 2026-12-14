import { GraduationCap, ClipboardCheck, BookOpen, MessageSquare } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { logoutUser } from "../../services/authService";

export default function TeacherDashboard() {
  const navigate = useNavigate();

  let user = {};
  try {
    user = JSON.parse(localStorage.getItem("current_user") || "{}");
  } catch {
    user = {};
  }

  const cards = [
    {
      title: "My Attendance",
      description: "View and manage class attendance.",
      icon: ClipboardCheck,
      path: "/attendance",
    },
    {
      title: "Exams",
      description: "View examination information.",
      icon: BookOpen,
      path: "/exams",
    },
    {
      title: "AI Assistant",
      description: "Get help from EduFlow AI.",
      icon: MessageSquare,
      path: "/ai-chat",
    },
  ];

  const handleLogout = () => {
    logoutUser();
    navigate("/login", { replace: true });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-indigo-600 p-8 text-white">
        <GraduationCap size={40} className="mb-4" />
        <h1 className="text-2xl font-bold">
          Welcome, {user.full_name || "Teacher"}!
        </h1>
        <p className="mt-2 text-indigo-100">
          Welcome to your EduFlow AI Teacher Dashboard.
        </p>
        <p className="mt-3 text-sm text-indigo-200">
          Role: Teacher
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <button
              key={card.path}
              onClick={() => navigate(card.path)}
              className="rounded-xl border border-gray-100 bg-white p-6 text-left shadow-sm transition hover:shadow-md"
            >
              <div className="mb-4 inline-flex rounded-xl bg-indigo-100 p-3 text-indigo-600">
                <Icon size={25} />
              </div>
              <h2 className="font-semibold text-gray-800">{card.title}</h2>
              <p className="mt-2 text-sm text-gray-500">
                {card.description}
              </p>
            </button>
          );
        })}
      </div>

      <button
        onClick={handleLogout}
        className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
      >
        Logout
      </button>
    </div>
  );
}
