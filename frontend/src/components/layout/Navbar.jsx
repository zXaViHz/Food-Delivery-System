import { useDispatch, useSelector } from "react-redux";
import { Link, NavLink } from "react-router-dom";
import { logout } from "../../features/auth/authSlice.js";

function hasRole(user, role) {
  return user?.roles?.includes(role);
}

export default function Navbar() {
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link className="flex items-center gap-2 font-semibold text-slate-950" to="/">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-sm font-bold text-white">
            FD
          </span>
          <span>Food Delivery</span>
        </Link>

        <div className="hidden items-center gap-1 text-sm md:flex">
          <NavLink className={({ isActive }) => `rounded-md px-3 py-2 ${isActive ? "bg-slate-100 text-slate-950" : "text-slate-600 hover:bg-slate-50"}`} to="/">
            Nha hang
          </NavLink>
          {isAuthenticated ? (
            <NavLink className={({ isActive }) => `rounded-md px-3 py-2 ${isActive ? "bg-slate-100 text-slate-950" : "text-slate-600 hover:bg-slate-50"}`} to="/orders">
              Don cua toi
            </NavLink>
          ) : null}
          {hasRole(user, "ROLE_OWNER") || hasRole(user, "ROLE_ADMIN") ? (
            <>
              <NavLink className={({ isActive }) => `rounded-md px-3 py-2 ${isActive ? "bg-slate-100 text-slate-950" : "text-slate-600 hover:bg-slate-50"}`} to="/owner/dashboard">
                Dashboard
              </NavLink>
              <NavLink className={({ isActive }) => `rounded-md px-3 py-2 ${isActive ? "bg-slate-100 text-slate-950" : "text-slate-600 hover:bg-slate-50"}`} to="/owner/menu">
                Thuc don
              </NavLink>
              <NavLink className={({ isActive }) => `rounded-md px-3 py-2 ${isActive ? "bg-slate-100 text-slate-950" : "text-slate-600 hover:bg-slate-50"}`} to="/owner/orders">
                Don quan
              </NavLink>
            </>
          ) : null}
          {hasRole(user, "ROLE_DRIVER") || hasRole(user, "ROLE_ADMIN") ? (
            <NavLink className={({ isActive }) => `rounded-md px-3 py-2 ${isActive ? "bg-slate-100 text-slate-950" : "text-slate-600 hover:bg-slate-50"}`} to="/driver/delivery-pool">
              Don giao
            </NavLink>
          ) : null}
        </div>

        <div className="flex items-center gap-3 text-sm">
          {isAuthenticated ? (
            <>
              <span className="hidden max-w-36 truncate text-slate-600 sm:inline">{user?.fullName || user?.email || "User"}</span>
              <button
                className="rounded-md border border-slate-300 px-3 py-2 font-medium text-slate-700 transition hover:bg-slate-50"
                onClick={() => dispatch(logout())}
                type="button"
              >
                Dang xuat
              </button>
            </>
          ) : (
            <>
              <Link className="rounded-md px-3 py-2 font-medium text-slate-700 transition hover:bg-slate-50" to="/login">
                Dang nhap
              </Link>
              <Link className="rounded-md bg-emerald-600 px-3 py-2 font-medium text-white transition hover:bg-emerald-700" to="/register">
                Dang ky
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
