import {
  ShoppingCart,
  ArrowRight,
  BookOpen,
  Pencil,
  Shirt,
  Sparkles,
  Box,
  LayoutGrid,
  Package,
} from "lucide-react";
import "./Sales.css";

const categories = [
  { id: "books", label: "Books & Notes", icon: BookOpen, tone: "pink" },
  { id: "stationery", label: "Stationery", icon: Pencil, tone: "yellow" },
  { id: "merch", label: "University Merch", icon: Shirt, tone: "green" },
  { id: "electronics", label: "Electronics", icon: Sparkles, tone: "purple" },
  { id: "snacks", label: "Snacks & Drinks", icon: Box, tone: "blue" },
  { id: "others", label: "Others", icon: LayoutGrid, tone: "plain" },
];

const recentOrders = [
  {
    id: 1234,
    name: "Calculus Textbook",
    date: "Sep 24, 2025",
    price: "120 EGP",
    status: "Delivered",
  },
  {
    id: 1235,
    name: "Notebook Set (5 pcs)",
    date: "Sep 23, 2025",
    price: "180 EGP",
    status: "In Progress",
  },
  {
    id: 1198,
    name: "Campus T-Shirt",
    date: "Sep 21, 2025",
    price: "240 EGP",
    status: "Delivered",
  },
  {
    id: 1172,
    name: "USB Flash Drive",
    date: "Sep 20, 2025",
    price: "300 EGP",
    status: "In Progress",
  },
];

/* ---------- Page header ---------- */
function SalesHeader() {
  return (
    <header className="sales-header">
      <div className="sales-header__row">
        <ShoppingCart size={24} className="sales-header__icon" />
        <h1 className="sales-header__title">Sales</h1>
      </div>
      <p className="sales-header__sub">
        Browse and purchase university products and services.
      </p>
    </header>
  );
}

/* ---------- Promo banner ---------- */
function SalesBanner({ onBrowse }) {
  return (
    <section className="sales-banner">
      <div className="sales-banner__text">
        <h2 className="sales-banner__title">
          Shop Campus, Support Your Journey
        </h2>
        <p className="sales-banner__desc">
          Get your study materials, university merch, and more — all in one
          place.
        </p>
        <button type="button" className="sales-banner__btn" onClick={onBrowse}>
          Browse Products <ArrowRight size={18} className="sales-flip" />
        </button>
      </div>
      <ShoppingCart
        size={66}
        strokeWidth={1.75}
        className="sales-banner__art"
        aria-hidden="true"
      />
    </section>
  );
}

/* ---------- Shared card header ---------- */
function CardHeader({ title, onViewAll }) {
  return (
    <div className="sales-card__header">
      <h2 className="sales-card__title">{title}</h2>
      <button type="button" className="sales-link" onClick={onViewAll}>
        View All <ArrowRight size={16} className="sales-flip" />
      </button>
    </div>
  );
}

/* ---------- Popular categories ---------- */
function PopularCategories({ items, onSelect, onViewAll }) {
  return (
    <section className="sales-card">
      <CardHeader title="Popular Categories" onViewAll={onViewAll} />
      <div className="sales-cats">
        {items.map(({ id, label, icon: Icon, tone }) => (
          <button
            key={id}
            type="button"
            className={`sales-cat sales-cat--${tone}`}
            onClick={() => onSelect(id)}
          >
            <Icon size={24} />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

/* ---------- Recent orders ---------- */
function OrderRow({ order, onClick }) {
  const statusClass = order.status === "Delivered" ? "delivered" : "progress";
  return (
    <li>
      <button
        type="button"
        className="sales-order"
        onClick={() => onClick(order)}
      >
        <span className="sales-order__icon">
          <Package size={21} />
        </span>
        <span className="sales-order__info">
          <span className="sales-order__name">{order.name}</span>
          <span className="sales-order__meta">
            {order.date} · Order #{order.id}
          </span>
        </span>
        <span className="sales-order__end">
          <span className={`sales-badge sales-badge--${statusClass}`}>
            {order.status}
          </span>
          <span className="sales-order__price">{order.price}</span>
        </span>
      </button>
    </li>
  );
}

function RecentOrders({ orders, onSelect, onViewAll }) {
  return (
    <section className="sales-card">
      <CardHeader title="Recent Orders" onViewAll={onViewAll} />
      <ul className="sales-orders">
        {orders.map((order) => (
          <OrderRow key={order.id} order={order} onClick={onSelect} />
        ))}
      </ul>
    </section>
  );
}

/* ---------- Page ---------- */
export default function Sales() {
  // Replace these with real navigation / API calls.
  const handleBrowse = () => console.log("Browse products");
  const handleCategory = (id) => console.log("Category:", id);
  const handleOrder = (order) => console.log("Order:", order.id);
  const handleViewAll = (section) => console.log("View all:", section);

  return (
    <div className="sales-page">
      <SalesHeader />
      <SalesBanner onBrowse={handleBrowse} />

      <div className="sales-grid">
        <PopularCategories
          items={categories}
          onSelect={handleCategory}
          onViewAll={() => handleViewAll("categories")}
        />
        <RecentOrders
          orders={recentOrders}
          onSelect={handleOrder}
          onViewAll={() => handleViewAll("orders")}
        />
      </div>
    </div>
  );
}
