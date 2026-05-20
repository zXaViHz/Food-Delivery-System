import { useEffect, useState } from "react";
import { orderApi } from "../../api/orderApi.js";
import websocketService from "../../utils/websocketService.js";

function formatCurrency(value) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(Number(value || 0));
}

export default function DeliveryPoolPage() {
  const [orders, setOrders] = useState([]);
  const [connected, setConnected] = useState(false);
  const [acceptingId, setAcceptingId] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    let subscription;

    async function bootstrap() {
      try {
        const response = await orderApi.getDeliveryPool();
        const payload = response.data?.data || response.data;

        if (mounted) {
          setOrders(Array.isArray(payload) ? payload : []);
        }
      } catch {
        if (mounted) {
          setOrders([]);
        }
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

      subscription = websocketService.subscribeToDeliveryPool((event) => {
        if (!event?.orderId) {
          return;
        }

        if (event.status === "READY_FOR_PICKUP") {
          setOrders((current) => {
            if (current.some((order) => order.id === event.orderId)) {
              return current;
            }
            return [{ id: event.orderId, status: event.status, items: [], totalAmount: 0 }, ...current];
          });
        } else {
          setOrders((current) => current.filter((order) => order.id !== event.orderId));
        }
      });
    }

    bootstrap();

    return () => {
      mounted = false;
      subscription?.unsubscribe();
      websocketService.disconnect();
    };
  }, []);

  const acceptOrder = async (orderId) => {
    try {
      setAcceptingId(orderId);
      setError(null);
      await orderApi.driverAcceptOrder(orderId);
      setOrders((current) => current.filter((order) => order.id !== orderId));
    } catch (acceptError) {
      setError(acceptError.response?.data?.message || "Nhan don that bai.");
    } finally {
      setAcceptingId(null);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-emerald-700">Driver</p>
          <h1 className="mt-1 text-3xl font-semibold text-slate-950">Don cho tai xe</h1>
          <p className="mt-2 text-sm text-slate-600">Don moi se tu dong xuat hien khi nha hang bao da nau xong.</p>
        </div>
        <span
          className={`w-fit rounded-full px-3 py-1 text-sm font-medium ${
            connected ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
          }`}
        >
          {connected ? "Realtime dang bat" : "Dang ket noi..."}
        </span>
      </div>

      {error ? <div className="mt-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}

      {orders.length === 0 ? (
        <div className="mt-8 rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600 shadow-sm">
          Chua co don san sang giao.
        </div>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {orders.map((order) => (
            <article key={order.id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-semibold text-slate-950">Don #{order.id}</h2>
                  <p className="mt-2 text-sm text-slate-600">{order.deliveryAddress || "Dang cho thong tin chi tiet"}</p>
                </div>
                <span className="rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">
                  {order.status}
                </span>
              </div>
              <div className="mt-4 space-y-1 text-sm text-slate-600">
                {(order.items || []).length > 0 ? (
                  order.items.map((item) => (
                    <p key={item.menuItemId}>
                      {item.quantity} x {item.name}
                    </p>
                  ))
                ) : (
                  <p>Don moi tu realtime pool</p>
                )}
              </div>
              <div className="mt-5 flex items-center justify-between gap-4">
                <p className="font-semibold text-slate-950">{formatCurrency(order.totalAmount)}</p>
                <button
                  className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300"
                  disabled={acceptingId === order.id}
                  onClick={() => acceptOrder(order.id)}
                  type="button"
                >
                  {acceptingId === order.id ? "Dang nhan..." : "Nhan giao don nay"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
