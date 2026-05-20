import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import { restaurantApi } from "../../api/restaurantApi.js";
import { addToCart, clearCartWarning, updateQuantity } from "../cart/cartSlice.js";

function formatCurrency(value) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(Number(value || 0));
}

function MenuQuantityControl({ quantity, onDecrease, onIncrease }) {
  return (
    <div className="flex items-center rounded-md border border-emerald-200 bg-emerald-50">
      <button
        className="h-9 w-9 text-lg font-semibold text-emerald-700 transition hover:bg-emerald-100"
        onClick={onDecrease}
        type="button"
      >
        -
      </button>
      <span className="w-9 text-center text-sm font-semibold text-emerald-800">{quantity}</span>
      <button
        className="h-9 w-9 text-lg font-semibold text-emerald-700 transition hover:bg-emerald-100"
        onClick={onIncrease}
        type="button"
      >
        +
      </button>
    </div>
  );
}

export default function RestaurantDetailPage() {
  const { restaurantId } = useParams();
  const dispatch = useDispatch();
  const cart = useSelector((state) => state.cart);
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    async function fetchRestaurant() {
      try {
        setLoading(true);
        setError(null);
        const response = await restaurantApi.getById(restaurantId);
        const payload = response.data?.data || response.data;

        if (active) {
          setRestaurant(payload);
        }
      } catch (fetchError) {
        if (active) {
          setError(fetchError.response?.data?.message || "Khong tai duoc thong tin nha hang.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchRestaurant();

    return () => {
      active = false;
    };
  }, [restaurantId]);

  const cartQuantityByItemId = useMemo(() => {
    return cart.items.reduce((acc, item) => {
      acc[item.menuItemId] = item.quantity;
      return acc;
    }, {});
  }, [cart.items]);

  const addItem = (item) => {
    dispatch(
      addToCart({
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        menuItemId: item.id,
        name: item.name,
        price: item.price,
        imageUrl: item.imageUrl,
        category: item.category,
        quantity: 1,
      })
    );
  };

  const changeQuantity = (item, nextQuantity) => {
    dispatch(updateQuantity({ menuItemId: item.id, quantity: nextQuantity }));
  };

  if (loading) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="rounded-lg border border-slate-200 bg-white p-6 text-slate-600 shadow-sm">
          Dang tai nha hang...
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-700">{error}</div>
      </section>
    );
  }

  if (!restaurant) {
    return null;
  }

  const menu = restaurant.menu || [];

  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="grid md:grid-cols-[1.3fr_2fr]">
          <div className="aspect-video bg-slate-100 md:aspect-auto">
            {restaurant.imageUrl ? (
              <img alt={restaurant.name} className="h-full w-full object-cover" src={restaurant.imageUrl} />
            ) : (
              <div className="flex h-full min-h-56 items-center justify-center text-slate-500">Chua co anh nha hang</div>
            )}
          </div>
          <div className="p-6">
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
              {restaurant.cuisineType || "Nha hang"}
            </span>
            <h1 className="mt-4 text-3xl font-semibold text-slate-950">{restaurant.name}</h1>
            <p className="mt-3 text-slate-600">{restaurant.description || "Thuc don dang san sang phuc vu ban."}</p>
            <div className="mt-5 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
              <div className="rounded-md bg-slate-50 p-3">
                <span className="block text-slate-500">Dia chi</span>
                <span className="font-medium text-slate-800">{restaurant.address}</span>
              </div>
              <div className="rounded-md bg-slate-50 p-3">
                <span className="block text-slate-500">Gio mo cua</span>
                <span className="font-medium text-slate-800">
                  {restaurant.operatingHours?.open || "--"} - {restaurant.operatingHours?.close || "--"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {cart.warning ? (
        <div className="mt-6 flex items-center justify-between gap-4 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <span>{cart.warning}</span>
          <button className="font-medium text-amber-900" onClick={() => dispatch(clearCartWarning())} type="button">
            Dong
          </button>
        </div>
      ) : null}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-slate-950">Thuc don</h2>
          <p className="mt-1 text-sm text-slate-600">{menu.length} mon dang hien thi</p>
        </div>
        {cart.items.length > 0 ? (
          <Link className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white" to="/checkout">
            Xem gio hang - {formatCurrency(cart.totalAmount)}
          </Link>
        ) : null}
      </div>

      {menu.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
          Nha hang chua co mon an.
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {menu.map((item) => {
            const quantity = cart.restaurantId === restaurant.id ? cartQuantityByItemId[item.id] || 0 : 0;

            return (
              <article key={item.id} className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
                <div className="aspect-video bg-slate-100">
                  {item.imageUrl ? (
                    <img alt={item.name} className="h-full w-full object-cover" src={item.imageUrl} />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-slate-500">Chua co anh</div>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-950">{item.name}</h3>
                      <p className="mt-1 text-sm text-slate-500">{item.category}</p>
                    </div>
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${
                        item.available ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {item.available ? "Con mon" : "Het mon"}
                    </span>
                  </div>
                  <p className="mt-3 line-clamp-2 min-h-10 text-sm text-slate-600">
                    {item.description || "Mon ngon dang cho ban thuong thuc."}
                  </p>
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <p className="text-lg font-semibold text-slate-950">{formatCurrency(item.price)}</p>
                    {quantity > 0 ? (
                      <MenuQuantityControl
                        quantity={quantity}
                        onDecrease={() => changeQuantity(item, quantity - 1)}
                        onIncrease={() => changeQuantity(item, quantity + 1)}
                      />
                    ) : (
                      <button
                        className="rounded-md bg-emerald-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                        disabled={!item.available}
                        onClick={() => addItem(item)}
                        type="button"
                      >
                        Them vao gio
                      </button>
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
