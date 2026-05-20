import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { dashboardApi } from "../../api/dashboardApi.js";
import { restaurantApi } from "../../api/restaurantApi.js";

function formatCurrency(value) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function formatCompactCurrency(value) {
  const number = Number(value || 0);

  if (number >= 1_000_000) {
    return `${Math.round(number / 1_000_000)}tr`;
  }

  if (number >= 1_000) {
    return `${Math.round(number / 1_000)}k`;
  }

  return `${number}`;
}

function MetricCard({ label, value, helper, tone = "default" }) {
  const tones = {
    default: "border-slate-200 bg-white",
    revenue: "border-emerald-200 bg-emerald-50",
    success: "border-sky-200 bg-sky-50",
  };

  return (
    <article className={`rounded-lg border p-5 shadow-sm ${tones[tone]}`}>
      <p className="text-sm font-medium text-slate-600">{label}</p>
      <p className="mt-3 text-3xl font-semibold text-slate-950">{value}</p>
      <p className="mt-2 text-sm text-slate-500">{helper}</p>
    </article>
  );
}

export default function OwnerDashboardPage() {
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState("");
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;

    async function fetchRestaurants() {
      try {
        setLoading(true);
        setError(null);
        const response = await restaurantApi.getOwnerRestaurants();
        const payload = response.data?.data || response.data;
        const ownerRestaurants = Array.isArray(payload) ? payload : [];

        if (!mounted) {
          return;
        }

        setRestaurants(ownerRestaurants);
        setSelectedRestaurantId(ownerRestaurants[0]?.id || "");
      } catch (fetchError) {
        if (mounted) {
          setError(fetchError.response?.data?.message || "Khong tai duoc danh sach nha hang.");
          setLoading(false);
        }
      }
    }

    fetchRestaurants();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    async function fetchDashboard() {
      if (!selectedRestaurantId) {
        setDashboard(null);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const response = await dashboardApi.getOwnerDashboard(selectedRestaurantId);
        const payload = response.data?.data || response.data;

        if (mounted) {
          setDashboard(payload);
        }
      } catch (fetchError) {
        if (mounted) {
          setError(fetchError.response?.data?.message || "Khong tai duoc thong ke doanh thu.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    fetchDashboard();

    return () => {
      mounted = false;
    };
  }, [selectedRestaurantId]);

  const stats = dashboard?.stats || {
    totalRevenue: 0,
    totalOrders: 0,
    totalCancelledOrders: 0,
    successRate: 0,
  };

  const chartData = useMemo(() => {
    return (dashboard?.dailyRevenue || []).map((item) => ({
      ...item,
      label: item.date?.slice(5) || item.date,
    }));
  }, [dashboard]);

  const hasChartData = chartData.some((item) => Number(item.revenue) > 0 || Number(item.orderCount) > 0);

  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-emerald-700">Revenue Analytics</p>
          <h1 className="mt-1 text-3xl font-semibold text-slate-950">Dashboard doanh thu</h1>
          <p className="mt-2 text-sm text-slate-600">Theo doi hieu qua kinh doanh va doanh thu 7 ngay gan nhat.</p>
        </div>

        {restaurants.length > 0 ? (
          <div className="w-full md:w-72">
            <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="restaurantId">
              Nha hang
            </label>
            <select
              id="restaurantId"
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              value={selectedRestaurantId}
              onChange={(event) => setSelectedRestaurantId(event.target.value)}
            >
              {restaurants.map((restaurant) => (
                <option key={restaurant.id} value={restaurant.id}>
                  {restaurant.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}
      </div>

      {error ? (
        <div className="mt-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      ) : null}

      {!loading && restaurants.length === 0 ? (
        <div className="mt-8 rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">Chua co nha hang</h2>
          <p className="mt-2 text-sm text-slate-600">Hay tao nha hang truoc khi xem thong ke doanh thu.</p>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <MetricCard
              helper="Tong gia tri cac don da giao thanh cong"
              label="Tong doanh thu"
              tone="revenue"
              value={loading ? "Dang tai..." : formatCurrency(stats.totalRevenue)}
            />
            <MetricCard
              helper={`${stats.totalCancelledOrders || 0} don da huy`}
              label="Tong so don"
              value={loading ? "Dang tai..." : stats.totalOrders}
            />
            <MetricCard
              helper="Ty le don delivered tren tong don hoan tat"
              label="Ty le thanh cong"
              tone="success"
              value={loading ? "Dang tai..." : `${Number(stats.successRate || 0).toFixed(2)}%`}
            />
          </div>

          <div className="mt-8 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">Doanh thu 7 ngay gan nhat</h2>
                <p className="mt-1 text-sm text-slate-600">Du lieu gom nhom theo ngay tu cac don DELIVERED.</p>
              </div>
              <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
                7 ngay
              </span>
            </div>

            <div className="mt-6 h-80">
              {loading ? (
                <div className="flex h-full items-center justify-center rounded-lg bg-slate-50 text-sm text-slate-500">
                  Dang tai bieu do...
                </div>
              ) : hasChartData ? (
                <ResponsiveContainer height="100%" width="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
                    <XAxis axisLine={false} dataKey="label" tick={{ fill: "#64748b", fontSize: 12 }} tickLine={false} />
                    <YAxis
                      axisLine={false}
                      tick={{ fill: "#64748b", fontSize: 12 }}
                      tickFormatter={formatCompactCurrency}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 8,
                        border: "1px solid #e2e8f0",
                        boxShadow: "0 10px 25px rgba(15, 23, 42, 0.08)",
                      }}
                      formatter={(value, name) => [
                        name === "revenue" ? formatCurrency(value) : value,
                        name === "revenue" ? "Doanh thu" : "So don",
                      ]}
                      labelFormatter={(label) => `Ngay ${label}`}
                    />
                    <Bar dataKey="revenue" fill="#059669" name="revenue" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-center">
                  <h3 className="font-semibold text-slate-950">Chua co doanh thu</h3>
                  <p className="mt-2 max-w-sm text-sm text-slate-600">
                    Khi co don hang DELIVERED, bieu do 7 ngay se tu dong hien thi doanh thu tai day.
                  </p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
