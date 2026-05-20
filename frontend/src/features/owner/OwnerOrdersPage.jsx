import { useEffect, useState } from "react";
import { orderApi } from "../../api/orderApi.js";

const nextOwnerActions = {
  PENDING: { status: "ACCEPTED", label: "Chap nhan" },
  ACCEPTED: { status: "PREPARING", label: "Bat dau nau" },
  PREPARING: { status: "READY_FOR_PICKUP", label: "Da nau xong" },
};

function formatCurrency(value) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(Number(value || 0));
}

export default function OwnerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchOrders() {
      try {
        setLoading(true);
        const response = await orderApi.getOwnerOrders();
        const payload = response.data?.data || response.data;
        setOrders(Array.isArray(payload) ? payload : []);
      } catch (fetchError) {
        setError(fetchError.response?.data?.message || "Khong tai duoc danh sach don hang.");
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, []);

  const updateStatus = async (order, targetStatus) => {
    try {
      setUpdatingId(order.id);
      setError(null);
      const response = await orderApi.ownerUpdateStatus(order.id, targetStatus);
      const updatedOrder = response.data?.data || response.data;
      setOrders((current) => current.map((item) => (item.id === updatedOrder.id ? updatedOrder : item)));
    } catch (updateError) {
      setError(updateError.response?.data?.message || "Cap nhat trang thai that bai.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-emerald-700">Restaurant Operations</p>
        <h1 className="mt-1 text-3xl font-semibold text-slate-950">Quan ly don hang</h1>
        <p className="mt-2 text-sm text-slate-600">Xu ly don theo dung luong trang thai cua cua hang.</p>
      </div>

      {error ? <div className="mt-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}

      {loading ? (
        <div className="mt-8 rounded-lg border border-slate-200 bg-white p-6 text-slate-600 shadow-sm">Dang tai don hang...</div>
      ) : orders.length === 0 ? (
        <div className="mt-8 rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600 shadow-sm">
          Chua co don hang nao.
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {orders.map((order) => {
            const action = nextOwnerActions[order.status];

            return (
              <article key={order.id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="font-semibold text-slate-950">Don #{order.id}</h2>
                      <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">{order.status}</span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">{order.deliveryAddress}</p>
                    <div className="mt-4 space-y-1 text-sm text-slate-600">
                      {(order.items || []).map((item) => (
                        <p key={item.menuItemId}>
                          {item.quantity} x {item.name}
                        </p>
                      ))}
                    </div>
                  </div>
                  <div className="min-w-44 text-left md:text-right">
                    <p className="text-lg font-semibold text-slate-950">{formatCurrency(order.totalAmount)}</p>
                    {action ? (
                      <button
                        className="mt-4 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300"
                        disabled={updatingId === order.id}
                        onClick={() => updateStatus(order, action.status)}
                        type="button"
                      >
                        {updatingId === order.id ? "Dang xu ly..." : action.label}
                      </button>
                    ) : (
                      <p className="mt-4 text-sm text-slate-500">Khong co thao tac tiep theo</p>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
