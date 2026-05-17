import { useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router-dom";

function normalizeRole(role) {
  if (!role) {
    return "";
  }

  return role.startsWith("ROLE_") ? role : `ROLE_${role}`;
}

function AccessDenied() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4">
      <section className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 text-center shadow-sm">
        <p className="text-sm font-medium uppercase tracking-wide text-red-600">Access Denied</p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-950">Ban khong co quyen truy cap</h1>
        <p className="mt-2 text-sm text-slate-600">
          Tai khoan hien tai khong co vai tro phu hop de xem trang nay.
        </p>
      </section>
    </main>
  );
}

export default function ProtectedRoute({ allowedRoles = [], children }) {
  const location = useLocation();
  const { isAuthenticated, user, token } = useSelector((state) => state.auth);
  const hasToken = isAuthenticated || Boolean(token);

  if (!hasToken) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles.length > 0) {
    const normalizedAllowedRoles = allowedRoles.map(normalizeRole);
    const userRoles = user?.roles || [];
    const hasRequiredRole = userRoles.some((role) => normalizedAllowedRoles.includes(normalizeRole(role)));

    if (!hasRequiredRole) {
      return <AccessDenied />;
    }
  }

  return children || <Outlet />;
}
