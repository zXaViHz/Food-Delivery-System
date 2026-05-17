import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { clearAuthError, login } from "./authSlice.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [validationErrors, setValidationErrors] = useState({});

  const redirectTo = location.state?.from?.pathname || "/";

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setValidationErrors((current) => ({ ...current, [name]: "" }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.email.trim()) {
      nextErrors.email = "Email khong duoc bo trong.";
    } else if (!emailPattern.test(form.email)) {
      nextErrors.email = "Email khong dung dinh dang.";
    }

    if (!form.password) {
      nextErrors.password = "Mat khau khong duoc bo trong.";
    }

    setValidationErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    const result = await dispatch(login(form));

    if (login.fulfilled.match(result)) {
      navigate(redirectTo, { replace: true });
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h1 className="text-2xl font-semibold text-slate-950">Dang nhap</h1>
          <p className="mt-2 text-sm text-slate-600">Truy cap Food Delivery System bang tai khoan cua ban.</p>
        </div>

        {error ? (
          <div className="mt-5 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              name="email"
              className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              placeholder="customer@example.com"
              type="email"
              value={form.email}
              onChange={handleChange}
            />
            {validationErrors.email ? <p className="mt-1 text-sm text-red-600">{validationErrors.email}</p> : null}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="password">
              Mat khau
            </label>
            <input
              id="password"
              name="password"
              className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              placeholder="Nhap mat khau"
              type="password"
              value={form.password}
              onChange={handleChange}
            />
            {validationErrors.password ? <p className="mt-1 text-sm text-red-600">{validationErrors.password}</p> : null}
          </div>

          <button
            className="w-full rounded-md bg-emerald-600 px-4 py-2 font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300"
            disabled={loading}
            type="submit"
          >
            {loading ? "Dang dang nhap..." : "Dang nhap"}
          </button>
        </form>

        <p className="mt-4 text-sm text-slate-600">
          Chua co tai khoan?{" "}
          <Link className="font-medium text-emerald-700 hover:text-emerald-800" to="/register">
            Dang ky
          </Link>
        </p>
      </section>
    </main>
  );
}
