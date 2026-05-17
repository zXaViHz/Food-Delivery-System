import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link className="font-semibold text-slate-950" to="/">
          Food Delivery
        </Link>
        <div className="flex gap-3 text-sm">
          <Link className="text-slate-700" to="/login">
            Dang nhap
          </Link>
          <Link className="text-slate-700" to="/register">
            Dang ky
          </Link>
        </div>
      </nav>
    </header>
  );
}
