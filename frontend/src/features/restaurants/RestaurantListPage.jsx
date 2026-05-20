import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { restaurantApi } from "../../api/restaurantApi.js";

function RestaurantCard({ restaurant }) {
  return (
    <Link
      className="group overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
      to={`/restaurants/${restaurant.id}`}
    >
      <div className="aspect-video bg-slate-100">
        {restaurant.imageUrl ? (
          <img alt={restaurant.name} className="h-full w-full object-cover transition group-hover:scale-[1.02]" src={restaurant.imageUrl} />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-emerald-50 to-slate-100 text-sm font-medium text-slate-500">
            Food Delivery
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-950">{restaurant.name}</h2>
            <p className="mt-1 text-sm text-slate-500">{restaurant.cuisineType || "Mon ngon moi ngay"}</p>
          </div>
          <span className="rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">Open</span>
        </div>
        <p className="mt-3 line-clamp-2 min-h-10 text-sm text-slate-600">
          {restaurant.description || "Kham pha thuc don va dat mon nhanh chong."}
        </p>
        <p className="mt-4 text-sm font-medium text-slate-700">{restaurant.address || "Dia chi dang cap nhat"}</p>
      </div>
    </Link>
  );
}

export default function RestaurantListPage() {
  const [restaurants, setRestaurants] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;

    async function fetchRestaurants() {
      try {
        setLoading(true);
        setError(null);
        const response = await restaurantApi.getAll();
        const payload = response.data?.data || response.data;

        if (mounted) {
          setRestaurants(Array.isArray(payload) ? payload : []);
        }
      } catch (fetchError) {
        if (mounted) {
          setError(fetchError.response?.data?.message || "Khong tai duoc danh sach nha hang.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    fetchRestaurants();

    return () => {
      mounted = false;
    };
  }, []);

  const filteredRestaurants = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase();

    if (!normalizedKeyword) {
      return restaurants;
    }

    return restaurants.filter((restaurant) => {
      return [restaurant.name, restaurant.cuisineType, restaurant.address]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(normalizedKeyword));
    });
  }, [keyword, restaurants]);

  return (
    <section>
      <div className="bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
              Dat mon nhanh, theo doi realtime
            </span>
            <h1 className="mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-slate-950 md:text-5xl">
              Food Delivery System cho portfolio full-stack
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600">
              Demo luong dat mon tu khach hang den chu quan va tai xe, ket hop Spring Boot, MongoDB, React va WebSocket.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700" to="/register">
                Bat dau demo
              </Link>
              <Link className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50" to="/owner/dashboard">
                Xem dashboard
              </Link>
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-5">
            <div className="grid gap-3">
              {["Customer dat mon", "Owner xu ly don", "Driver nhan giao", "Realtime tracking"].map((item) => (
                <div key={item} className="rounded-md bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-slate-950">Nha hang dang mo</h2>
            <p className="mt-1 text-sm text-slate-600">Chon nha hang de xem thuc don va them mon vao gio.</p>
          </div>
          <input
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 md:w-80"
            placeholder="Tim theo ten, mon, dia chi..."
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />
        </div>

        {error ? (
          <div className="mt-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        ) : null}

        {loading ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-72 animate-pulse rounded-lg bg-slate-200" />
            ))}
          </div>
        ) : filteredRestaurants.length === 0 ? (
          <div className="mt-6 rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm">
            <h3 className="text-lg font-semibold text-slate-950">Chua co nha hang hien thi</h3>
            <p className="mt-2 text-sm text-slate-600">Dang nhap tai khoan owner de tao nha hang va them mon demo.</p>
            <Link className="mt-5 inline-flex rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white" to="/owner/menu">
              Quan ly thuc don
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredRestaurants.map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
