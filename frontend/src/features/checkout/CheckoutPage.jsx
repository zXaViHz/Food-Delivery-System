import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { orderApi } from "../../api/orderApi.js";
import { clearCart, removeFromCart, updateQuantity } from "../cart/cartSlice.js";

function formatCurrency(value) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(Number(value || 0));
}

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const cart = useSelector((state) => state.cart);
  const [form, setForm] = useState({
    deliveryAddress: "",
    phone: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState(null);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.deliveryAddress.trim()) {
      nextErrors.deliveryAddress = "Dia chi giao hang khong duoc bo trong.";
    }

    if (!form.phone.trim()) {
      nextErrors.phone = "So dien thoai khong duoc bo trong.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const submitOrder = async (event) => {
    event.preventDefault();

    if (!validate() || cart.items.length === 0) {
      return;
    }

    try {
      setSubmitting(true);
      setApiError(null);

      await orderApi.create({
        restaurantId: cart.restaurantId,
        deliveryAddress: `${form.deliveryAddress.trim()} - SDT: ${form.phone.trim()}`,
        items: cart.items.map((item) => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
        })),
      });

      dispatch(clearCart());
      navigate("/orders", { replace: true });
    } catch (error) {
      setApiError(error.response?.data?.message || "Dat hang that bai. Vui long thu lai.");
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.items.length === 0) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-10">
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-semibold text-slate-950">Gio hang dang trong</h1>
          <p className="mt-2 text-slate-600">Hay chon mon truoc khi thanh toan.</p>
          <Link className="mt-5 inline-flex rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white" to="/">
            Tim nha hang
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-emerald-700">Checkout</p>
        <h1 className="mt-1 text-3xl font-semibold text-slate-950">Xac nhan don hang</h1>
        <p className="mt-2 text-sm text-slate-600">{cart.restaurantName}</p>
      </div>

      {apiError ? (
        <div className="mt-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{apiError}</div>
      ) : null}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-lg font-semibold text-slate-950">Mon da chon</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {cart.items.map((item) => (
              <div key={item.menuItemId} className="flex gap-4 px-5 py-4">
                <div className="h-20 w-20 overflow-hidden rounded-md bg-slate-100">
                  {item.imageUrl ? (
                    <img alt={item.name} className="h-full w-full object-cover" src={item.imageUrl} />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-slate-950">{item.name}</h3>
                      <p className="mt-1 text-sm text-slate-500">{formatCurrency(item.price)}</p>
                    </div>
                    <button
                      className="text-sm font-medium text-red-600 hover:text-red-700"
                      onClick={() => dispatch(removeFromCart(item.menuItemId))}
                      type="button"
                    >
                      Xoa
                    </button>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-4">
                    <div className="flex items-center rounded-md border border-slate-200">
                      <button
                        className="h-8 w-8 text-lg text-slate-700 hover:bg-slate-50"
                        onClick={() =>
                          dispatch(updateQuantity({ menuItemId: item.menuItemId, quantity: item.quantity - 1 }))
                        }
                        type="button"
                      >
                        -
                      </button>
                      <span className="w-9 text-center text-sm font-semibold">{item.quantity}</span>
                      <button
                        className="h-8 w-8 text-lg text-slate-700 hover:bg-slate-50"
                        onClick={() =>
                          dispatch(updateQuantity({ menuItemId: item.menuItemId, quantity: item.quantity + 1 }))
                        }
                        type="button"
                      >
                        +
                      </button>
                    </div>
                    <p className="font-semibold text-slate-950">{formatCurrency(item.price * item.quantity)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <form className="h-fit rounded-lg border border-slate-200 bg-white p-5 shadow-sm" onSubmit={submitOrder} noValidate>
          <h2 className="text-lg font-semibold text-slate-950">Thong tin giao hang</h2>

          <div className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="deliveryAddress">
                Dia chi giao hang
              </label>
              <textarea
                id="deliveryAddress"
                name="deliveryAddress"
                className="min-h-24 w-full rounded-md border border-slate-300 px-3 py-2 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                placeholder="So nha, duong, phuong, quan..."
                value={form.deliveryAddress}
                onChange={handleChange}
              />
              {errors.deliveryAddress ? <p className="mt-1 text-sm text-red-600">{errors.deliveryAddress}</p> : null}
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
              {errors.phone ? <p className="mt-1 text-sm text-red-600">{errors.phone}</p> : null}
            </div>
          </div>

          <div className="mt-6 space-y-3 border-t border-slate-200 pt-5">
            <div className="flex justify-between text-sm text-slate-600">
              <span>Tam tinh</span>
              <span>{formatCurrency(cart.totalAmount)}</span>
            </div>
            <div className="flex justify-between text-sm text-slate-600">
              <span>Phi giao hang</span>
              <span>Se tinh sau</span>
            </div>
            <div className="flex justify-between text-lg font-semibold text-slate-950">
              <span>Tong cong</span>
              <span>{formatCurrency(cart.totalAmount)}</span>
            </div>
          </div>

          <button
            className="mt-6 w-full rounded-md bg-emerald-600 px-4 py-3 font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300"
            disabled={submitting}
            type="submit"
          >
            {submitting ? "Dang dat hang..." : "Dat hang ngay"}
          </button>
        </form>
      </div>
    </section>
  );
}
