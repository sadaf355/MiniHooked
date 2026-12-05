import React, { useEffect, useState } from "react";
import { API_BASE } from "../../config/api";
import { formatPrice } from "../../utils/formatters";
export const AdminAnalyticsPage = () => {
  const [data, setData] = useState(null),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/analytics`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("minihooked_token") || ""}` },
        });
        const json = await res.json();
        if (!res.ok || !json.success) throw new Error(json.message || "Unable to load analytics");
        if (active) setData(json.data);
      } catch (e) {
        if (active) setError(e.message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);
  if (loading) return <div className="p-8">Loading analytics…</div>;
  if (error) return <div className="p-8 text-primary dark:text-blush">{error}</div>;
  const stats = [
    ["Revenue", formatPrice(data.revenue)],
    ["Pending orders", data.pendingOrders],
    ["Delivered orders", data.completedOrders],
    ["Cancelled orders", data.cancelledOrders],
    ["New customers this month", data.newCustomers],
  ];
  return (
    <main className="max-w-7xl mx-auto p-6 md:p-8 space-y-8">
      <header>
        <h1 className="text-3xl font-serif font-semibold">Admin analytics</h1>
        <p className="text-sm text-light-text-muted mt-1">
          Aggregated from actual orders and customer records.
        </p>
      </header>
      <section className="grid sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {stats.map(([k, v]) => (
          <article key={k} className="border border-light-border dark:border-dark-border rounded-2xl bg-bg-soft/50 dark:bg-dark-surface p-5">
            <p className="text-xs text-light-text-muted uppercase">{k}</p>
            <p className="text-2xl font-bold mt-2">{v}</p>
          </article>
        ))}
      </section>
      <section className="grid lg:grid-cols-2 gap-6">
        <article className="border border-light-border dark:border-dark-border rounded-2xl p-6 bg-bg-soft/50 dark:bg-dark-surface">
          <h2 className="font-bold mb-4">Monthly revenue</h2>
          {data.monthlySales.some((m) => m.sales > 0) ? (
            data.monthlySales.map((m) => (
              <div key={m.month} className="flex justify-between py-2 border-b border-light-border dark:border-dark-border text-sm">
                <span>{m.month}</span>
                <b>{formatPrice(m.sales)}</b>
              </div>
            ))
          ) : (
            <p className="text-sm text-light-text-muted">No orders have been recorded this year.</p>
          )}
        </article>
        <article className="border border-light-border dark:border-dark-border rounded-2xl p-6 bg-bg-soft/50 dark:bg-dark-surface">
          <h2 className="font-bold mb-4">Best sellers</h2>
          {data.topProducts.length ? (
            data.topProducts.map((p) => (
              <div key={p.name} className="flex justify-between py-2 border-b border-light-border dark:border-dark-border text-sm">
                <span>{p.name}</span>
                <b>{p.sales} sold</b>
              </div>
            ))
          ) : (
            <p className="text-sm text-light-text-muted">No order items have been sold yet.</p>
          )}
        </article>
      </section>
    </main>
  );
};
export default AdminAnalyticsPage;
