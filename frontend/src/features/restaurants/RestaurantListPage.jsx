import { Link } from "react-router-dom";

export default function RestaurantListPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-950">Nha hang</h1>
          <p className="mt-1 text-sm text-slate-600">Danh sach nha hang se duoc nap tu API.</p>
        </div>
        <Link className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white" to="/orders">
          Don cua toi
        </Link>
      </div>
    </section>
  );
}
