import React, { useState, useEffect } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useAuth, useOrders, useWishlist, useNotification } from "../hooks";
import { formatPrice, formatDate } from "../utils/formatters";
import { useSettings } from "../hooks";
import { OrderService } from "../services";
import { PageBanner } from "../components";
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
    <main className="site-container py-8 md:py-10 space-y-7">
      <PageBanner
        breadcrumbs={[{ label: "My account", path: "/customer/dashboard" }]}
        eyebrow="My account"
        title="Hello,"
        accent={user?.name || "there"}
        subtitle="Your orders, saved items and account details."
      />
      <nav className="flex flex-wrap gap-2 border-b-2 border-dashed border-cherry/25 dark:border-dark-border pb-4">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 min-h-11 rounded-full text-sm font-bold capitalize cursor-pointer border-2 transition-colors ${tab === t ? "bg-cherry text-ivory border-cherry" : "border-dashed border-walnut/35 bg-cream text-light-text-main dark:bg-dark-surface dark:border-dark-border hover:border-cherry"}`}
          >
            {t}
          </button>
        ))}
      </nav>
      {tab === "dashboard" && (
        <section className="grid md:grid-cols-2 gap-5">
          <button
            onClick={() => setTab("orders")}
            className="text-left rounded-[26px] border-2 border-dashed border-cherry/33 dark:border-dark-border bg-cream dark:bg-dark-surface p-6 cursor-pointer hover:border-cherry transition-colors"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-light-text-muted">Your orders</p>
            <p className="text-3xl font-serif font-bold mt-2 text-light-text-main">{orders.length}</p>
            <span className="text-sm font-bold text-cherry dark:text-[#f27a8b] mt-1 inline-block">View order history →</span>
          </button>
          <button
            onClick={() => setTab("wishlist")}
            className="text-left rounded-[26px] border-2 border-dashed border-cherry/33 dark:border-dark-border bg-cream dark:bg-dark-surface p-6 cursor-pointer hover:border-cherry transition-colors"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-light-text-muted">Saved wishlist items</p>
            <p className="text-3xl font-serif font-bold mt-2 text-light-text-main">{wishlistItems.length}</p>
            <span className="text-sm font-bold text-cherry dark:text-[#f27a8b] mt-1 inline-block">View wishlist →</span>
          </button>
          <div className="rounded-[26px] border-2 border-dashed border-cherry/33 dark:border-dark-border bg-cream dark:bg-dark-surface p-6 md:col-span-2">
            <h2 className="font-serif font-bold text-[22px] text-light-text-main mb-2">Recent orders</h2>
            {orders.length ? (
              orders.slice(0, 3).map((o) => (
                <div key={o.id} className="flex flex-wrap justify-between gap-4 py-3 border-b-2 border-dashed border-cherry/15 dark:border-dark-border text-sm">
                  <span>
                    #{o.id.slice(0, 8)} · {formatDate(o.date)}
                  </span>
                  <b className="text-cherry dark:text-[#f27a8b]">{formatPrice(o.total)}</b>
                  <span className="px-3 py-0.5 rounded-full bg-blush-soft text-walnut dark:bg-dark-bg dark:text-[#f5ebdd] text-xs font-bold capitalize">
                    {o.status.replaceAll("_", " ")}
                  </span>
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
        <section className="rounded-[26px] border-2 border-dashed border-cherry/33 dark:border-dark-border bg-cream dark:bg-dark-surface p-6">
          <h2 className="font-serif font-bold text-[22px] mb-4">Order history</h2>
          {loading ? (
            <p>Loading your orders…</p>
          ) : orders.length ? (
            orders.map((o) => (
              <article
                key={o.id}
                className="py-4 border-b-2 border-dashed border-cherry/20 dark:border-dark-border flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <b className="font-serif text-base">Order #{o.id.slice(0, 8)}</b>
                  <p className="text-xs text-light-text-muted">
                    {formatDate(o.date)} · {o.items.length} item(s)
                  </p>
                </div>
                <div className="text-right">
                  <b className="text-cherry dark:text-[#f27a8b]">{formatPrice(o.total)}</b>
                  <p className="text-xs font-bold capitalize px-2.5 py-0.5 rounded-full bg-blush-soft text-walnut dark:bg-dark-bg dark:text-[#f5ebdd] mt-1">
                    {o.status.replaceAll("_", " ")}
                  </p>
                </div>
                <Link className="min-h-11 inline-flex items-center px-2 text-cherry dark:text-[#f27a8b] text-xs font-bold hover:underline" to={`/order/${o.id}`}>
                  Details
                </Link>
                {o.paymentMethod === "UPI" && o.status === "payment_verification" && (
                  <Link className="min-h-11 inline-flex items-center px-2 text-cherry dark:text-[#f27a8b] text-xs font-bold hover:underline" to={`/customer/payment/${o.id}`}>
                    Payment details
                  </Link>
                )}
                {settings?.whatsappNumber && (
                  <a
                    className="inline-flex items-center justify-center w-full sm:w-auto min-h-11 px-4 rounded-full bg-walnut hover:bg-cherry-deep text-ivory text-xs font-bold transition-colors text-center"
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
                      className="border-2 border-walnut/20 dark:border-dark-border bg-white dark:bg-dark-bg rounded-[14px] px-3 py-2 min-h-11 text-base sm:text-sm flex-1 text-light-text-main focus:border-cherry focus:outline-none"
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
                      className="text-xs rounded-full bg-cherry hover:bg-cherry-deep text-ivory px-4 min-h-11 font-bold whitespace-nowrap cursor-pointer"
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
        <section className="rounded-[26px] border-2 border-dashed border-cherry/33 dark:border-dark-border bg-cream dark:bg-dark-surface p-6">
          <h2 className="font-serif font-bold text-[22px] mb-4">Your wishlist</h2>
          {wishlistItems.length ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {wishlistItems.map((item, i) => (
                <article key={item.id || item.variantId || i} className="border-2 border-walnut/15 dark:border-dark-border bg-white dark:bg-dark-bg rounded-[18px] p-4">
                  <p className="font-serif italic font-medium text-lg text-light-text-main">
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
          className="max-w-xl rounded-[26px] border-2 border-dashed border-cherry/33 dark:border-dark-border bg-cream dark:bg-dark-surface p-4 sm:p-6 space-y-4"
        >
          <h2 className="font-serif font-bold text-[22px]">Profile details</h2>
          <label className="block text-sm font-semibold">
            Name
            <input
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="block w-full min-h-11 border-2 border-walnut/20 dark:border-dark-border bg-white dark:bg-dark-bg rounded-[14px] px-4 py-2.5 mt-1 text-base md:text-sm focus:border-cherry focus:outline-none"
              required
            />
          </label>
          <label className="block text-sm font-semibold">
            Email
            <input
              type="email"
              autoComplete="email"
              value={user?.email || ""}
              disabled
              className="block w-full min-h-11 border-2 border-walnut/15 dark:border-dark-border bg-oat/40 dark:bg-dark-bg/50 rounded-[14px] px-4 py-2.5 mt-1 text-base md:text-sm"
            />
          </label>
          <label className="block text-sm font-semibold">
            Phone
            <input
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="block w-full min-h-11 border-2 border-walnut/20 dark:border-dark-border bg-white dark:bg-dark-bg rounded-[14px] px-4 py-2.5 mt-1 text-base md:text-sm focus:border-cherry focus:outline-none"
            />
          </label>
          <button className="w-full sm:w-auto rounded-full bg-cherry hover:bg-cherry-deep text-ivory px-7 min-h-11 text-sm font-bold cursor-pointer">
            Save changes
          </button>
        </form>
      )}
      <div className="flex justify-end">
        <button onClick={logout} className="min-h-11 px-4 rounded-full text-sm text-cherry dark:text-[#f27a8b] font-bold hover:underline cursor-pointer">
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
    <main className="site-container max-w-5xl py-10">
      <h1 className="text-3xl font-serif font-normal">My addresses</h1>
      <p className="text-sm text-light-text-muted mt-2">
        Saved delivery addresses on your account.
      </p>
      {addresses.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          {addresses.map((a) => (
            <article
              key={a.id}
              className="border border-light-border dark:border-dark-border bg-bg-soft/40 dark:bg-dark-surface rounded-3xl p-5 min-w-0"
            >
              <b className="break-words">{a.fullName}</b>
              <p className="text-sm mt-2 break-words [overflow-wrap:anywhere]">
                {[a.house, a.street, a.area, a.city, a.state, a.pincode, a.country]
                  .filter(Boolean)
                  .join(", ")}
              </p>
              <p className="text-xs text-light-text-muted mt-1 break-all">{a.phone}</p>
            </article>
          ))}
        </div>
      ) : (
        <p className="mt-6 text-sm text-light-text-muted">
          No saved addresses yet. Add one during checkout.
        </p>
      )}
      <Link to="/checkout" className="min-h-11 inline-flex items-center mt-6 text-primary text-sm font-bold hover:underline">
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
  if (loading) return <main className="site-container max-w-4xl p-6 sm:p-8">Loading order…</main>;
  if (!order) return <main className="site-container max-w-4xl p-6 sm:p-8">Order not found.</main>;
  return (
    <main className="site-container max-w-4xl py-8 md:py-10 space-y-6">
      <Link to="/customer/dashboard?tab=orders" className="min-h-11 inline-flex items-center text-primary text-sm font-semibold hover:underline">
        ← Back to orders
      </Link>
      <header>
        <h1 className="text-3xl font-serif font-normal break-words">
          Order #{order.id.slice(0, 8).toUpperCase()}
        </h1>
        <p className="text-sm text-light-text-muted mt-2">
          {formatDate(order.date)} · {order.status.replaceAll("_", " ")}
        </p>
      </header>
      <section className="border-2 border-dashed border-cherry/33 dark:border-dark-border bg-cream dark:bg-dark-surface rounded-[26px] p-4 sm:p-6">
        <h2 className="font-serif font-bold text-[22px] mb-2">Items</h2>
        {order.items.map((item, index) => (
          <div key={index} className="flex justify-between gap-3 border-b-2 border-dashed border-cherry/15 dark:border-dark-border py-3 text-sm">
            <span className="min-w-0 break-words">
              {item.product?.name || "Item"} × {item.quantity}
            </span>
            <b className="shrink-0">{formatPrice((item.product?.price || 0) * item.quantity)}</b>
          </div>
        ))}
        <div className="flex justify-between items-baseline pt-4 mt-2 border-t-[3px] border-walnut dark:border-dark-text-main">
          <span className="font-serif font-bold text-[22px]">Total</span>
          <span className="font-serif font-bold text-[26px] text-cherry dark:text-[#f27a8b]">{formatPrice(order.total)}</span>
        </div>
      </section>
      <section className="border-2 border-dashed border-cherry/33 dark:border-dark-border bg-cream dark:bg-dark-surface rounded-[26px] p-4 sm:p-6">
        <h2 className="font-serif font-bold text-[22px]">Delivery address</h2>
        <p className="text-sm mt-2 break-words [overflow-wrap:anywhere]">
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
        <p className="text-sm text-light-text-muted break-all">{order.shippingAddress?.phone}</p>
      </section>
      {order.trackingNumber && (
        <section className="border-2 border-dashed border-cherry/33 dark:border-dark-border bg-cream dark:bg-dark-surface rounded-[26px] p-4 sm:p-6">
          <h2 className="font-serif font-bold text-[22px]">Tracking</h2>
          <p className="text-sm mt-2 break-all">{order.trackingNumber}</p>
        </section>
      )}
      {order.paymentUtr && (
        <section className="border-2 border-dashed border-cherry/33 dark:border-dark-border bg-cream dark:bg-dark-surface rounded-[26px] p-4 sm:p-6">
          <h2 className="font-serif font-bold text-[22px]">Payment proof</h2>
          <p className="text-sm mt-2 break-all">UTR: {order.paymentUtr}</p>
          {order.paymentScreenshot && (
            <a
              className="min-h-11 inline-flex items-center text-cherry dark:text-[#f27a8b] underline text-sm font-bold"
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
          className="w-full sm:w-auto justify-center rounded-full bg-walnut hover:bg-cherry-deep text-ivory px-6 min-h-11 inline-flex items-center text-sm font-bold transition-colors text-center"
          target="_blank"
          rel="noreferrer"
          href={`https://wa.me/${toWhatsAppNumber(settings.whatsappNumber)}?text=${encodeURIComponent(`Hello, my order is #${order.id.slice(0, 8).toUpperCase()}.\nItems: ${order.items.map((i) => `${i.product?.name || "Item"} x ${i.quantity}`).join(", ")}\nAmount: ${formatPrice(order.total)}\nAddress: ${[order.shippingAddress?.house, order.shippingAddress?.street, order.shippingAddress?.area, order.shippingAddress?.city, order.shippingAddress?.state, order.shippingAddress?.pincode].filter(Boolean).join(", ")}`)}`}
        >
          Send order details on WhatsApp
        </a>
      )}
      {order.status === "delivered" && (
        <form
          className="border-2 border-dashed border-cherry/33 bg-cream dark:bg-dark-surface dark:border-dark-border rounded-[26px] p-4 sm:p-6 space-y-3"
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
          <h2 className="font-serif font-bold text-[22px]">Report a problem with my order</h2>
          <textarea
            value={returnReason}
            onChange={(e) => setReturnReason(e.target.value)}
            className="w-full border-2 border-walnut/20 bg-white dark:bg-dark-bg dark:border-dark-border rounded-[14px] p-3 text-base sm:text-sm text-light-text-main focus:border-cherry focus:outline-none"
            placeholder="Tell us what went wrong with your order and we will get back to you"
            rows={3}
          />
          <button className="w-full sm:w-auto rounded-full bg-cherry hover:bg-cherry-deep text-ivory px-6 min-h-11 text-sm font-bold cursor-pointer">
            Send message
          </button>
        </form>
      )}
    </main>
  );
};
