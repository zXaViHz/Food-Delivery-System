import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { orderApi } from "../../api/orderApi.js";
import websocketService from "../../utils/websocketService.js";

const steps = [
  { key: "PENDING", label: "Cho xac nhan" },
  { key: "ACCEPTED", label: "Da nhan don" },
  { key: "PREPARING", label: "Dang nau" },
  { key: "READY_FOR_PICKUP", label: "Cho tai xe" },
  { key: "DELIVERING", label: "Dang giao" },
  { key: "DELIVERED", label: "Hoan tat" },
];

function formatCurrency(value) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(Number(value || 0));
}

export default function OrderTrackingPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    let mounted = true;
    let subscription;

    async function bootstrap() {
      try {
        setLoading(true);
        const response = await orderApi.getById(orderId);
        const payload = response.data?.data || response.data;

        if (mounted) {
          setOrder(payload);
        }

        websocketService.connect(
          () => {
            if (mounted) {
              setConnected(true);
            }
          },
          (message) => {
            if (mounted) {
              setError(message);
            }
          }
        );

        subscription = websocketService.subscribeToOrder(orderId, (event) => {
          setOrder((current) => (current ? { ...current, status: event.status } : current));
        });
      } catch (fetchError) {
        if (mounted) {
          setError(fetchError.response?.data?.message || "Khong tai duoc don hang.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    bootstrap();

    return () => {
      mounted = false;
      subscription?.unsubscribe();
      websocketService.disconnect();
    };
  }, [orderId]);

  const currentStepIndex = useMemo(() => {
    return Math.max(0, steps.findIndex((step) => step.key === order?.status));
  }, [order?.status]);

  if (loading) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-8">
        <div className="rounded-lg border border-slate-200 bg-white p-6 text-slate-600 shadow-sm">Dang tai don hang...</div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-8">
        <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-700">{error}</div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-emerald-700">Realtime Tracking</p>
          <h1 className="mt-1 text-3xl font-semibold text-slate-950">Theo doi don hang</h1>
          <p className="mt-2 text-sm text-slate-600">Ma don: {order?.id}</p>
        </div>
        <span
          className={`w-fit rounded-full px-3 py-1 text-sm font-medium ${
            connected ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
          }`}
        >
          {connected ? "Dang ket noi realtime" : "Dang ket noi..."}
        </span>
      </div>

      <div className="mt-8 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="grid gap-4 md:grid-cols-6">
          {steps.map((step, index) => {
            const active = index <= currentStepIndex;
            const current = index === currentStepIndex;

            return (
              <div key={step.key} className="relative">
                <div className="flex items-center md:block">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold transition ${
                      active ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-400"
                    } ${current ? "ring-4 ring-emerald-100" : ""}`}
                  >
                    {index + 1}
                  </div>
                  <div className="ml-3 md:ml-0 md:mt-3">
                    <p className={`text-sm font-medium ${active ? "text-slate-950" : "text-slate-500"}`}>{step.label}</p>
                    <p className="mt-1 text-xs text-slate-500">{step.key}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-lg font-semibold text-slate-950">Mon da dat</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {(order?.items || []).map((item) => (
              <div key={item.menuItemId} className="flex items-center justify-between gap-4 px-5 py-4">
                <div>
                  <p className="font-medium text-slate-950">{item.name}</p>
                  <p className="mt-1 text-sm text-slate-500">
                    {item.quantity} x {formatCurrency(item.price)}
                  </p>
                </div>
                <p className="font-semibold text-slate-950">{formatCurrency(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>
        </div>

        <aside className="h-fit rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">Tong ket</h2>
          <div className="mt-4 space-y-3 text-sm text-slate-600">
            <div className="flex justify-between">
              <span>Trang thai</span>
              <span className="font-medium text-slate-950">{order?.status}</span>
            </div>
            <div className="flex justify-between">
              <span>Tong tien</span>
              <span className="font-semibold text-slate-950">{formatCurrency(order?.totalAmount)}</span>
            </div>
          </div>
          <Link className="mt-5 block rounded-md border border-slate-300 px-4 py-2 text-center text-sm font-medium text-slate-700" to="/orders">
            Quay lai lich su
          </Link>
        </aside>
      </div>
    </section>
  );
}
