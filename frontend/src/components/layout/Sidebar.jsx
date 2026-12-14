
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  Layers,
  ClipboardCheck,
  Wallet,
  CreditCard,
  FileText,
  Trophy,
  UserCheck,
  MessageSquare,
  ClipboardList,
  LogOut,
  X,
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";
import { logoutUser } from "../../services/authService";

const menuItems = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard, roles: ["center_admin", "super_admin"] },
  { name: "My Dashboard", path: "/teacher-dashboard", icon: LayoutDashboard, roles: ["teacher"] },
  { name: "Students", path: "/students", icon: Users, roles: ["center_admin", "super_admin"] },
  { name: "Teachers", path: "/teachers", icon: GraduationCap, roles: ["center_admin", "super_admin"] },
  { name: "Teacher Applications", path: "/teacher-applications", icon: ClipboardList, roles: ["center_admin", "super_admin"] },
  { name: "Courses", path: "/courses", icon: BookOpen, roles: ["center_admin", "super_admin"] },
  { name: "Batches", path: "/batches", icon: Layers, roles: ["center_admin", "super_admin"] },
  { name: "Attendance", path: "/attendance", icon: ClipboardCheck },
  { name: "Fees", path: "/fees", icon: Wallet, roles: ["center_admin", "super_admin"] },
  { name: "Payments", path: "/payments", icon: CreditCard, roles: ["center_admin", "super_admin"] },
  { name: "Exams", path: "/exams", icon: FileText, roles: ["center_admin", "super_admin"] },
  { name: "Results", path: "/results", icon: Trophy, roles: ["center_admin", "super_admin"] },
  { name: "Enrollments", path: "/enrollments", icon: UserCheck, roles: ["center_admin", "super_admin"] },
  { name: "AI Assistant", path: "/ai-chat", icon: MessageSquare, roles: ["center_admin", "super_admin"] },
];

export default function Sidebar({ isOpen, onClose }) {
  const navigate = useNavigate();

  let user = {};
  try {
    user = JSON.parse(localStorage.getItem("current_user") || "{}");
  } catch {
    user = {};
  }

  const visibleMenuItems = menuItems.filter(
    (item) => !item.roles || item.roles.includes(user.role)
  );

  const handleLogout = () => {
    logoutUser();
    navigate("/login", { replace: true });
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-900 text-white transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-700 px-6">
          <div className="flex items-center gap-3">
            <GraduationCap size={30} className="text-indigo-400" />
            <span className="text-xl font-bold">EduFlow AI</span>
          </div>

          <button onClick={onClose} className="lg:hidden">
            <X size={22} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Main Menu
          </p>

          {visibleMenuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                    isActive
                      ? "bg-indigo-600 text-white"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-700 p-4">

          <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-red-400 hover:bg-slate-800">
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
