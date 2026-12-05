import React, { useState, useEffect } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useAuth, useOrders, useWishlist, useNotification } from "../hooks";
import { formatPrice, formatDate } from "../utils/formatters";
import { useSettings } from "../hooks";
import { OrderService } from "../services";
const toWhatsAppNumber = (value) => {
  const digits = String(value || "").replace(/\D/g, "");
  return digits.length === 10 ? `91${digits}` : digits;
};
export const CustomerDashboardPage = ({ initialTab = "dashboard" }) => {
  const { user, isAuthenticated, logout, updateProfile } = useAuth();
  const { orders, loading } = useOrders();
  const { wishlistItems } = useWishlist();
  const { showSuccess, showError } = useNotification();
  const { settings } = useSettings();
  const [returnReason, setReturnReason] = useState({});
  const [tab, setTab] = useState(
    new URLSearchParams(window.location.search).get("tab") || initialTab,
  );
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  const save = async (e) => {
    e.preventDefault();
    try {
      await updateProfile({ name, phone });
      showSuccess("Profile updated.");
    } catch (err) {
      showError(err.message || "Profile update failed.");
    }
  };
  const tabs = ["dashboard", "orders", "wishlist", "profile"];
  return (
    <main className="max-w-6xl mx-auto w-full px-5 md:px-8 py-10 space-y-7">
      <header>
        <p className="text-xs uppercase tracking-widest text-primary">My account</p>
        <h1 className="text-3xl font-serif font-normal mt-2">Hello, {user?.name || "there"}</h1>
        <p className="text-sm text-light-text-muted mt-1">
          Your orders, saved items and account details.
        </p>
      </header>
      <nav className="flex flex-wrap gap-2 border-b border-light-border dark:border-dark-border pb-4">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 min-h-11 rounded-full text-xs font-bold capitalize cursor-pointer ${tab === t ? "bg-primary text-[#fbf6ee]" : "bg-bg-soft text-light-text-main dark:bg-dark-surface"}`}
          >
            {t}
          </button>
        ))}
      </nav>
      {tab === "dashboard" && (
        <section className="grid md:grid-cols-2 gap-5">
          <button
            onClick={() => setTab("orders")}
            className="text-left rounded-3xl border border-light-border dark:border-dark-border bg-bg-soft/40 dark:bg-dark-surface p-6 cursor-pointer"
          >
            <p className="text-xs text-light-text-muted">Your orders</p>
            <p className="text-3xl font-bold mt-2 text-light-text-main">{orders.length}</p>
            <span className="text-xs text-primary">View order history →</span>
          </button>
          <button
            onClick={() => setTab("wishlist")}
            className="text-left rounded-3xl border border-light-border dark:border-dark-border bg-bg-soft/40 dark:bg-dark-surface p-6 cursor-pointer"
          >
            <p className="text-xs text-light-text-muted">Saved wishlist items</p>
            <p className="text-3xl font-bold mt-2 text-light-text-main">{wishlistItems.length}</p>
            <span className="text-xs text-primary">View wishlist →</span>
          </button>
          <div className="rounded-3xl border border-light-border dark:border-dark-border bg-bg-soft/40 dark:bg-dark-surface p-6 md:col-span-2">
            <h2 className="font-bold text-light-text-main">Recent orders</h2>
            {orders.length ? (
              orders.slice(0, 3).map((o) => (
                <div key={o.id} className="flex justify-between gap-4 py-3 border-b text-sm">
                  <span>
                    #{o.id.slice(0, 8)} · {formatDate(o.date)}
                  </span>
                  <b>{formatPrice(o.total)}</b>
                  <span className="capitalize">{o.status.replaceAll("_", " ")}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-light-text-muted py-4">
                You have not placed an order yet.
              </p>
            )}
          </div>
        </section>
      )}
      {tab === "orders" && (
        <section className="rounded-3xl border border-light-border dark:border-dark-border bg-bg-soft/40 dark:bg-dark-surface p-6">
          <h2 className="font-bold text-lg mb-4">Order history</h2>
          {loading ? (
            <p>Loading your orders…</p>
          ) : orders.length ? (
            orders.map((o) => (
              <article
                key={o.id}
                className="py-4 border-b flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <b>Order #{o.id.slice(0, 8)}</b>
                  <p className="text-xs text-light-text-muted">
                    {formatDate(o.date)} · {o.items.length} item(s)
                  </p>
                </div>
                <div className="text-right">
                  <b>{formatPrice(o.total)}</b>
                  <p className="text-xs capitalize">{o.status.replaceAll("_", " ")}</p>
                </div>
                <Link className="text-primary text-xs font-bold" to={`/order/${o.id}`}>
                  Details
                </Link>
                {o.paymentMethod === "UPI" && o.status === "payment_verification" && (
                  <Link className="text-primary text-xs font-bold" to={`/customer/payment/${o.id}`}>
                    Payment details
                  </Link>
                )}
                {settings?.whatsappNumber && (
                  <a
                    className="text-highlight text-xs font-bold"
                    target="_blank"
                    rel="noreferrer"
                    href={`https://wa.me/${toWhatsAppNumber(settings.whatsappNumber)}?text=${encodeURIComponent(`Hello, here are my order details.\nOrder: #${o.id.slice(0, 8).toUpperCase()}\nItems: ${o.items.map((i) => `${i.product?.name || "Item"} x ${i.quantity}`).join(", ")}\nAmount: ${formatPrice(o.total)}\nAddress: ${[o.address?.house, o.address?.street, o.address?.area, o.address?.city, o.address?.state, o.address?.pincode].filter(Boolean).join(", ")}`)}`}
                  >
                    Send order details on WhatsApp
                  </a>
                )}
                {o.status === "delivered" && (
                  <div className="w-full max-w-md flex flex-col sm:flex-row gap-2 mt-2">
                    <input
                      aria-label="Describe the problem with your order"
                      value={returnReason[o.id] || ""}
                      onChange={(e) => setReturnReason((v) => ({ ...v, [o.id]: e.target.value }))}
                      placeholder="Describe the problem with your order"
                      className="border border-light-border bg-bg-warm dark:bg-dark-surface rounded-xl px-3 py-2 min-h-11 text-xs flex-1 text-light-text-main"
                    />
                    <button
                      onClick={async () => {
                        try {
                          await OrderService.requestReturn(
                            o.id,
                            returnReason[o.id] || "Order issue reported",
                          );
                          showSuccess("Your message has been sent.");
                          setReturnReason((v) => ({ ...v, [o.id]: "" }));
                        } catch (e) {
                          showError(e.message);
                        }
                      }}
                      className="text-xs rounded-full bg-primary hover:bg-primary-hover text-white px-4 min-h-11 font-semibold whitespace-nowrap cursor-pointer"
                    >
                      Report a problem with my order
                    </button>
                  </div>
                )}
              </article>
            ))
          ) : (
            <p className="text-sm text-light-text-muted">
              No orders yet. Your placed orders will appear here.
            </p>
          )}
        </section>
      )}
      {tab === "wishlist" && (
        <section className="rounded-3xl border border-light-border dark:border-dark-border bg-bg-soft/40 dark:bg-dark-surface p-6">
          <h2 className="font-bold text-lg mb-4">Your wishlist</h2>
          {wishlistItems.length ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {wishlistItems.map((item, i) => (
                <article key={item.id || item.variantId || i} className="border rounded-xl p-4">
                  <p className="font-semibold">
                    {item.name || item.variant?.product?.name || "Saved product"}
                  </p>
                  <p className="text-xs text-light-text-muted mt-1">
                    {item.variant?.color || ""} {item.variant?.size || ""}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <p className="text-sm text-light-text-muted">Your wishlist is empty.</p>
          )}
        </section>
      )}
      {tab === "profile" && (
        <form
          onSubmit={save}
          className="max-w-xl rounded-3xl border border-light-border dark:border-dark-border bg-bg-soft/40 dark:bg-dark-surface p-6 space-y-4"
        >
          <h2 className="font-bold text-lg">Profile details</h2>
          <label className="block text-sm">
            Name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="block w-full border border-light-border bg-bg-warm dark:bg-dark-surface rounded-xl p-3 mt-1"
              required
            />
          </label>
          <label className="block text-sm">
            Email
            <input
              value={user?.email || ""}
              disabled
              className="block w-full border border-light-border bg-bg-warm dark:bg-dark-surface rounded-xl p-3 mt-1 bg-bg-soft"
            />
          </label>
          <label className="block text-sm">
            Phone
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="block w-full border border-light-border bg-bg-warm dark:bg-dark-surface rounded-xl p-3 mt-1"
            />
          </label>
          <button className="rounded-full bg-primary hover:bg-primary-hover text-white px-6 min-h-11 text-sm font-bold">
            Save changes
          </button>
        </form>
      )}
      <div className="flex justify-end">
        <button onClick={logout} className="min-h-11 px-4 rounded-full text-xs text-primary dark:text-blush font-bold hover:underline cursor-pointer">
          Sign out
        </button>
      </div>
    </main>
  );
};
export default CustomerDashboardPage;

export const OrdersPage = () => <CustomerDashboardPage initialTab="orders" />;
export const CustomerProfilePage = () => <CustomerDashboardPage initialTab="profile" />;
export const CustomerAddressesPage = () => {
  const { user } = useAuth();
  const addresses = user?.addresses || [];
  return (
    <main className="max-w-5xl mx-auto px-5 py-10">
      <h1 className="text-3xl font-serif font-normal">My addresses</h1>
      <p className="text-sm text-light-text-muted mt-2">
        Saved delivery addresses on your account.
      </p>
      {addresses.length ? (
        <div className="grid md:grid-cols-2 gap-4 mt-6">
          {addresses.map((a) => (
            <article
              key={a.id}
              className="border border-light-border dark:border-dark-border bg-bg-soft/40 dark:bg-dark-surface rounded-3xl p-5"
            >
              <b>{a.fullName}</b>
              <p className="text-sm mt-2">
                {[a.house, a.street, a.area, a.city, a.state, a.pincode, a.country]
                  .filter(Boolean)
                  .join(", ")}
              </p>
              <p className="text-xs text-light-text-muted mt-1">{a.phone}</p>
            </article>
          ))}
        </div>
      ) : (
        <p className="mt-6 text-sm text-light-text-muted">
          No saved addresses yet. Add one during checkout.
        </p>
      )}
      <Link to="/checkout" className="inline-block mt-6 text-primary text-sm font-bold">
        Continue to checkout
      </Link>
    </main>
  );
};
export const CustomerSettingsPage = () => <CustomerDashboardPage initialTab="profile" />;
export const OrderDetailsPage = () => {
  const { id } = useParams();
  const { showError, showSuccess } = useNotification();
  const { settings } = useSettings();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [returnReason, setReturnReason] = useState("");
  useEffect(() => {
    let active = true;
    OrderService.getOrderById(id)
      .then((value) => {
        if (active) setOrder(value);
      })
      .catch((error) => {
        if (active) showError(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);
  if (loading) return <main className="max-w-4xl mx-auto p-8">Loading order…</main>;
  if (!order) return <main className="max-w-4xl mx-auto p-8">Order not found.</main>;
  return (
    <main className="max-w-4xl mx-auto px-5 py-10 space-y-6">
      <Link to="/customer/dashboard?tab=orders" className="text-primary text-sm">
        ← Back to orders
      </Link>
      <header>
        <h1 className="text-3xl font-serif font-normal">
          Order #{order.id.slice(0, 8).toUpperCase()}
        </h1>
        <p className="text-sm text-light-text-muted mt-2">
          {formatDate(order.date)} · {order.status.replaceAll("_", " ")}
        </p>
      </header>
      <section className="border border-light-border dark:border-dark-border bg-bg-soft/40 dark:bg-dark-surface rounded-3xl p-5">
        <h2 className="font-bold">Items</h2>
        {order.items.map((item, index) => (
          <div key={index} className="flex justify-between border-b py-3 text-sm">
            <span>
              {item.product?.name || "Item"} × {item.quantity}
            </span>
            <b>{formatPrice((item.product?.price || 0) * item.quantity)}</b>
          </div>
        ))}
        <div className="flex justify-between pt-4 font-bold">
          <span>Total</span>
          <span>{formatPrice(order.total)}</span>
        </div>
      </section>
      <section className="border border-light-border dark:border-dark-border bg-bg-soft/40 dark:bg-dark-surface rounded-3xl p-5">
        <h2 className="font-bold">Delivery address</h2>
        <p className="text-sm mt-2">
          {[
            order.shippingAddress?.name,
            order.shippingAddress?.house,
            order.shippingAddress?.street,
            order.shippingAddress?.area,
            order.shippingAddress?.city,
            order.shippingAddress?.state,
            order.shippingAddress?.pincode,
          ]
            .filter(Boolean)
            .join(", ")}
        </p>
        <p className="text-sm text-light-text-muted">{order.shippingAddress?.phone}</p>
      </section>
      {order.trackingNumber && (
        <section className="border border-light-border dark:border-dark-border bg-bg-soft/40 dark:bg-dark-surface rounded-3xl p-5">
          <h2 className="font-bold">Tracking</h2>
          <p className="text-sm mt-2">{order.trackingNumber}</p>
        </section>
      )}
      {order.paymentUtr && (
        <section className="border border-light-border dark:border-dark-border bg-bg-soft/40 dark:bg-dark-surface rounded-3xl p-5">
          <h2 className="font-bold">Payment proof</h2>
          <p className="text-sm mt-2">UTR: {order.paymentUtr}</p>
          {order.paymentScreenshot && (
            <a
              className="text-primary underline text-sm"
              href={order.paymentScreenshot}
              target="_blank"
              rel="noreferrer"
            >
              View screenshot
            </a>
          )}
        </section>
      )}
      {settings?.whatsappNumber && (
        <a
          className="inline-flex rounded-full bg-highlight hover:bg-highlight-hover text-white px-6 min-h-11 inline-flex items-center text-sm font-bold"
          target="_blank"
          rel="noreferrer"
          href={`https://wa.me/${toWhatsAppNumber(settings.whatsappNumber)}?text=${encodeURIComponent(`Hello, my order is #${order.id.slice(0, 8).toUpperCase()}.\nItems: ${order.items.map((i) => `${i.product?.name || "Item"} x ${i.quantity}`).join(", ")}\nAmount: ${formatPrice(order.total)}\nAddress: ${[order.shippingAddress?.house, order.shippingAddress?.street, order.shippingAddress?.area, order.shippingAddress?.city, order.shippingAddress?.state, order.shippingAddress?.pincode].filter(Boolean).join(", ")}`)}`}
        >
          Send order details on WhatsApp
        </a>
      )}
      {order.status === "delivered" && (
        <form
          className="border border-light-border bg-bg-soft dark:bg-dark-surface rounded-3xl p-5 space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await OrderService.requestReturn(order.id, returnReason || "Order issue reported");
              showSuccess("Your message has been sent.");
              setReturnReason("");
            } catch (error) {
              showError(error.message);
            }
          }}
        >
          <h2 className="font-bold">Report a problem with my order</h2>
          <textarea
            value={returnReason}
            onChange={(e) => setReturnReason(e.target.value)}
            className="w-full border border-light-border bg-bg-warm dark:bg-dark-bg rounded-xl p-3 text-sm text-light-text-main"
            placeholder="Tell us what went wrong with your order and we will get back to you"
            rows={3}
          />
          <button className="rounded-full bg-primary hover:bg-primary-hover text-white px-5 min-h-11 text-sm font-bold cursor-pointer">
            Send message
          </button>
        </form>
      )}
    </main>
  );
};
