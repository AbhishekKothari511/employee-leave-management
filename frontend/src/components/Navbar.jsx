import { CalendarDays, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <CalendarDays className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-bold tracking-tight text-slate-900">LeaveFlow</p>
            <p className="hidden text-xs text-slate-500 sm:block">
              Employee Leave Management
            </p>
          </div>
        </div>

        {user && (
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="text-right">
              <div className="flex items-center justify-end gap-2">
                <p className="text-sm font-semibold text-slate-900">{user.name}</p>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                    user.role === "admin"
                      ? "bg-violet-100 text-violet-700"
                      : "bg-indigo-100 text-indigo-700"
                  }`}
                >
                  {user.role}
                </span>
              </div>
              <p className="hidden text-xs text-slate-500 sm:block">
                {user.department} · {user.email}
              </p>
            </div>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 sm:text-sm"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
