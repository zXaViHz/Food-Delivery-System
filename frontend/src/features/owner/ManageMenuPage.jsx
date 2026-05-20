import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  addMenuItem,
  clearRestaurantError,
  fetchOwnerRestaurant,
  updateMenuItem,
} from "../restaurant/restaurantSlice.js";

const emptyForm = {
  id: null,
  name: "",
  price: "",
  category: "",
  description: "",
  imageUrl: "",
  available: true,
};

function formatCurrency(value) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(Number(value || 0));
}

function MenuModal({ form, errors, saving, onChange, onClose, onSubmit }) {
  const editing = Boolean(form.id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4 py-8">
      <section className="w-full max-w-2xl rounded-lg bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-950">{editing ? "Sua mon an" : "Them mon moi"}</h2>
            <p className="mt-1 text-sm text-slate-600">Cap nhat thong tin mon trong thuc don nha hang.</p>
          </div>
          <button
            className="rounded-md px-2 py-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            onClick={onClose}
            type="button"
          >
            X
          </button>
        </div>

        <form className="space-y-5 px-6 py-5" onSubmit={onSubmit} noValidate>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="name">
                Ten mon
              </label>
              <input
                id="name"
                name="name"
                className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                placeholder="Com tam suon"
                value={form.name}
                onChange={onChange}
              />
              {errors.name ? <p className="mt-1 text-sm text-red-600">{errors.name}</p> : null}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="category">
                Danh muc
              </label>
              <input
                id="category"
                name="category"
                className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                placeholder="Com"
                value={form.category}
                onChange={onChange}
              />
              {errors.category ? <p className="mt-1 text-sm text-red-600">{errors.category}</p> : null}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="price">
                Gia ban
              </label>
              <input
                id="price"
                name="price"
                className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                min="0"
                placeholder="55000"
                type="number"
                value={form.price}
                onChange={onChange}
              />
              {errors.price ? <p className="mt-1 text-sm text-red-600">{errors.price}</p> : null}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="imageUrl">
                Anh mon an
              </label>
              <input
                id="imageUrl"
                name="imageUrl"
                className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                placeholder="https://..."
                value={form.imageUrl}
                onChange={onChange}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="description">
              Mo ta
            </label>
            <textarea
              id="description"
              name="description"
              className="min-h-24 w-full rounded-md border border-slate-300 px-3 py-2 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              placeholder="Mo ta ngan ve mon an"
              value={form.description}
              onChange={onChange}
            />
          </div>

          <label className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <span>
              <span className="block text-sm font-medium text-slate-800">Trang thai mon</span>
              <span className="text-sm text-slate-500">{form.available ? "Con mon" : "Het mon"}</span>
            </span>
            <input
              checked={form.available}
              className="h-5 w-5 accent-emerald-600"
              name="available"
              type="checkbox"
              onChange={onChange}
            />
          </label>

          <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">
            <button
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              onClick={onClose}
              type="button"
            >
              Huy
            </button>
            <button
              className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300"
              disabled={saving}
              type="submit"
            >
              {saving ? "Dang luu..." : editing ? "Luu thay doi" : "Them mon"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default function ManageMenuPage() {
  const dispatch = useDispatch();
  const { restaurant, menu, loading, saving, error } = useSelector((state) => state.ownerRestaurant);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  const categories = useMemo(() => {
    return [...new Set(menu.map((item) => item.category).filter(Boolean))];
  }, [menu]);

  useEffect(() => {
    dispatch(fetchOwnerRestaurant());
  }, [dispatch]);

  const openCreateModal = () => {
    dispatch(clearRestaurantError());
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    dispatch(clearRestaurantError());
    setForm({
      id: item.id,
      name: item.name || "",
      price: item.price || "",
      category: item.category || "",
      description: item.description || "",
      imageUrl: item.imageUrl || "",
      available: Boolean(item.available),
    });
    setErrors({});
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setForm(emptyForm);
    setErrors({});
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
    setErrors((current) => ({ ...current, [name]: "" }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.name.trim()) {
      nextErrors.name = "Ten mon khong duoc bo trong.";
    }

    if (!form.category.trim()) {
      nextErrors.category = "Danh muc khong duoc bo trong.";
    }

    if (form.price === "" || Number(form.price) < 0) {
      nextErrors.price = "Gia mon phai lon hon hoac bang 0.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const toPayload = () => ({
    name: form.name.trim(),
    price: Number(form.price),
    category: form.category.trim(),
    description: form.description.trim(),
    imageUrl: form.imageUrl.trim(),
    available: form.available,
  });

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validate() || !restaurant?.id) {
      return;
    }

    const action = form.id
      ? updateMenuItem({ restaurantId: restaurant.id, menuItemId: form.id, payload: toPayload() })
      : addMenuItem({ restaurantId: restaurant.id, payload: toPayload() });

    const result = await dispatch(action);

    if (addMenuItem.fulfilled.match(result) || updateMenuItem.fulfilled.match(result)) {
      closeModal();
    }
  };

  const toggleAvailability = (item) => {
    if (!restaurant?.id) {
      return;
    }

    dispatch(
      updateMenuItem({
        restaurantId: restaurant.id,
        menuItemId: item.id,
        payload: {
          name: item.name,
          price: item.price,
          category: item.category,
          description: item.description,
          imageUrl: item.imageUrl,
          available: !item.available,
        },
      })
    );
  };

  if (loading) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="rounded-lg border border-slate-200 bg-white p-6 text-slate-600 shadow-sm">Dang tai thuc don...</div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-emerald-700">Owner Dashboard</p>
          <h1 className="mt-1 text-3xl font-semibold text-slate-950">Quan ly thuc don</h1>
          <p className="mt-2 text-sm text-slate-600">
            {restaurant ? restaurant.name : "Chua tim thay nha hang cua tai khoan nay."}
          </p>
        </div>
        <button
          className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300"
          disabled={!restaurant}
          onClick={openCreateModal}
          type="button"
        >
          Them mon moi
        </button>
      </div>

      {error ? (
        <div className="mt-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      ) : null}

      {!restaurant ? (
        <div className="mt-8 rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">Ban chua co nha hang</h2>
          <p className="mt-2 text-sm text-slate-600">Hay tao nha hang truoc khi quan ly thuc don.</p>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-sm text-slate-500">Tong so mon</p>
              <p className="mt-2 text-2xl font-semibold text-slate-950">{menu.length}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-sm text-slate-500">Con mon</p>
              <p className="mt-2 text-2xl font-semibold text-emerald-700">
                {menu.filter((item) => item.available).length}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-sm text-slate-500">Danh muc</p>
              <p className="mt-2 text-2xl font-semibold text-slate-950">{categories.length}</p>
            </div>
          </div>

          {menu.length === 0 ? (
            <div className="mt-8 rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm">
              <h2 className="text-lg font-semibold text-slate-950">Thuc don dang trong</h2>
              <p className="mt-2 text-sm text-slate-600">Them mon dau tien de khach hang co the dat hang.</p>
            </div>
          ) : (
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {menu.map((item) => (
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
                        <h2 className="text-lg font-semibold text-slate-950">{item.name}</h2>
                        <p className="mt-1 text-sm text-slate-500">{item.category}</p>
                      </div>
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${
                          item.available ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {item.available ? "Con mon" : "Het mon"}
                      </span>
                    </div>

                    <p className="mt-3 line-clamp-2 min-h-10 text-sm text-slate-600">
                      {item.description || "Chua co mo ta cho mon nay."}
                    </p>
                    <p className="mt-4 text-lg font-semibold text-slate-950">{formatCurrency(item.price)}</p>

                    <div className="mt-4 flex gap-2">
                      <button
                        className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                        onClick={() => openEditModal(item)}
                        type="button"
                      >
                        Sua
                      </button>
                      <button
                        className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition ${
                          item.available
                            ? "bg-slate-900 text-white hover:bg-slate-700"
                            : "bg-emerald-600 text-white hover:bg-emerald-700"
                        }`}
                        disabled={saving}
                        onClick={() => toggleAvailability(item)}
                        type="button"
                      >
                        {item.available ? "Tat mon" : "Bat mon"}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {modalOpen ? (
        <MenuModal
          errors={errors}
          form={form}
          saving={saving}
          onChange={handleChange}
          onClose={closeModal}
          onSubmit={handleSubmit}
        />
      ) : null}
    </section>
  );
}
