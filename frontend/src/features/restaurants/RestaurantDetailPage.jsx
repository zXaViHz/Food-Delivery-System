import MenuItemCard from "./MenuItemCard.jsx";

export default function RestaurantDetailPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-slate-950">Chi tiet nha hang</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <MenuItemCard />
      </div>
    </section>
  );
}
