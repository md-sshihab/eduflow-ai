
import { useEffect, useState } from "react";
import {
  Menu,
  Search,
  Bell,
  ChevronDown,
  User,
  LogOut,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { getCurrentUser, logoutUser } from "../../services/authService";

export default function Navbar({ onMenuClick }) {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const data = await getCurrentUser();
        setUser(data);
      } catch (error) {
        console.error("Failed to load user:", error);
      }
    };

    loadUser();
  }, []);

  const handleLogout = () => {
    logoutUser();
    navigate("/login", { replace: true });
  };

  const formatRole = (role) => {
    if (!role) return "User";

    return role
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">

      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        >
          <Menu size={22} />
        </button>

        <div className="hidden items-center gap-2 rounded-lg bg-slate-100 px-4 py-2.5 sm:flex">
          <Search size={18} className="text-slate-400" />
          <input
            type="text"
            placeholder="Search anything..."
            className="w-48 bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">

        <button className="relative rounded-full p-2 text-slate-500 hover:bg-slate-100">
          <Bell size={21} />
          <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />
        </button>

        <div className="h-8 w-px bg-slate-200" />

        <div className="relative">
          <button
            onClick={() => setMenuOpen((current) => !current)}
            className="flex items-center gap-3 rounded-lg p-1 hover:bg-slate-50"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
              <User size={21} />
            </div>

            <div className="hidden text-left sm:block">
              <p className="max-w-36 truncate text-sm font-semibold text-slate-800">
                {user?.full_name || "Loading..."}
              </p>
              <p className="text-xs text-slate-500">
                {formatRole(user?.role)}
              </p>
            </div>

            <ChevronDown
              size={17}
              className="hidden text-slate-400 sm:block"
            />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">

              <div className="border-b border-slate-100 px-2 pb-3">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {user?.full_name || "User"}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {user?.email || ""}
                </p>
                <p className="mt-1 text-xs text-indigo-600">
                  {formatRole(user?.role)}
                </p>
              </div>

              <button
                onClick={handleLogout}
                className="mt-2 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                <LogOut size={17} />
                Sign Out
              </button>

            </div>
          )}
        </div>

      </div>
    </header>
  );
}
