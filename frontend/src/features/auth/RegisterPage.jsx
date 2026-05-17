import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { clearAuthError, register } from "./authSlice.js";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const roleOptions = [
  { value: "CUSTOMER", label: "Khach hang" },
  { value: "OWNER", label: "Chu cua hang" },
  { value: "DRIVER", label: "Tai xe" },
];

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    role: "CUSTOMER",
  });
  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setValidationErrors((current) => ({ ...current, [name]: "" }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.fullName.trim()) {
      nextErrors.fullName = "Ho ten khong duoc bo trong.";
    }

    if (!form.email.trim()) {
      nextErrors.email = "Email khong duoc bo trong.";
    } else if (!emailPattern.test(form.email)) {
      nextErrors.email = "Email khong dung dinh dang.";
    }

    if (!form.phone.trim()) {
      nextErrors.phone = "So dien thoai khong duoc bo trong.";
    }

    if (!form.password) {
      nextErrors.password = "Mat khau khong duoc bo trong.";
    } else if (form.password.length < 8) {
      nextErrors.password = "Mat khau phai co it nhat 8 ky tu.";
    }

    setValidationErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    const result = await dispatch(register(form));

    if (register.fulfilled.match(result)) {
      if (result.payload?.accessToken) {
        navigate("/", { replace: true });
      } else {
        navigate("/login", { replace: true });
      }
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h1 className="text-2xl font-semibold text-slate-950">Dang ky</h1>
          <p className="mt-2 text-sm text-slate-600">Tao tai khoan moi cho Food Delivery System.</p>
        </div>

        {error ? (
          <div className="mt-5 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="fullName">
              Ho ten
            </label>
            <input
              id="fullName"
              name="fullName"
              className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              placeholder="Nguyen Van A"
              value={form.fullName}
              onChange={handleChange}
            />
            {validationErrors.fullName ? <p className="mt-1 text-sm text-red-600">{validationErrors.fullName}</p> : null}
          </div>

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
            <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="phone">
              So dien thoai
            </label>
            <input
              id="phone"
              name="phone"
              className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              placeholder="0909123456"
              value={form.phone}
              onChange={handleChange}
            />
            {validationErrors.phone ? <p className="mt-1 text-sm text-red-600">{validationErrors.phone}</p> : null}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="password">
              Mat khau
            </label>
            <input
              id="password"
              name="password"
              className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              placeholder="Toi thieu 8 ky tu"
              type="password"
              value={form.password}
              onChange={handleChange}
            />
            {validationErrors.password ? <p className="mt-1 text-sm text-red-600">{validationErrors.password}</p> : null}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="role">
              Vai tro
            </label>
            <select
              id="role"
              name="role"
              className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              value={form.role}
              onChange={handleChange}
            >
              {roleOptions.map((role) => (
                <option key={role.value} value={role.value}>
                  {role.label}
                </option>
              ))}
            </select>
          </div>

          <button
            className="w-full rounded-md bg-emerald-600 px-4 py-2 font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300"
            disabled={loading}
            type="submit"
          >
            {loading ? "Dang tao tai khoan..." : "Tao tai khoan"}
          </button>
        </form>

        <p className="mt-4 text-sm text-slate-600">
          Da co tai khoan?{" "}
          <Link className="font-medium text-emerald-700 hover:text-emerald-800" to="/login">
            Dang nhap
          </Link>
        </p>
      </section>
    </main>
  );
}
