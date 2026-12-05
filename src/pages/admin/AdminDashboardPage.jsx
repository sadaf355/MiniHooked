import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatPrice } from "../../utils/formatters";
import { API_BASE } from "../../config/api";
const headers = () => ({
  Authorization: `Bearer ${localStorage.getItem("minihooked_token") || ""}`,
});
export const AdminDashboardPage = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/analytics`, { headers: headers() });
        const body = await res.json();
        if (!res.ok || !body.success)
          throw new Error(body.message || "Analytics could not be loaded");
        if (live) setData(body.data);
      } catch (e) {
        if (live) setError(e.message);
      } finally {
        if (live) setLoading(false);
      }
    })();
    return () => {
      live = false;
    };
  }, []);
  if (loading) return <div className="p-8">Loading store analytics…</div>;
  if (error)
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold">Dashboard unavailable</h1>
        <p className="mt-2 text-primary dark:text-blush">{error}</p>
      </div>
    );
  const cards = [
    ["Revenue", formatPrice(data.revenue)],
    ["Pending orders", data.pendingOrders],
    ["Delivered orders", data.completedOrders],
    ["Customers this month", data.newCustomers],
    ["Pending custom requests", data.pendingCustomRequests],
  ];
  return (
    <main className="max-w-7xl mx-auto p-6 md:p-8 space-y-8">
      <header>
        <h1 className="text-3xl font-serif font-semibold">Store dashboard</h1>
        <p className="text-sm text-light-text-muted mt-1">
          Live figures from recorded store activity.
        </p>
      </header>
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {cards.map(([label, value]) => (
          <article key={label} className="rounded-2xl border border-light-border dark:border-dark-border bg-bg-soft/50 dark:bg-dark-surface p-5">
            <p className="text-xs uppercase tracking-wide text-light-text-muted">{label}</p>
            <p className="text-2xl font-bold mt-2">{value}</p>
          </article>
        ))}
      </section>
      <section className="grid lg:grid-cols-2 gap-6">
        <article className="rounded-2xl border border-light-border dark:border-dark-border bg-bg-soft/50 dark:bg-dark-surface p-6">
          <h2 className="font-bold text-lg mb-4">Recent monthly sales</h2>
          {data.monthlySales?.some((x) => x.sales > 0) ? (
            <div className="space-y-3">
              {data.monthlySales.map((m) => (
                <div key={m.month}>
                  <div className="flex justify-between text-sm">
                    <span>{m.month}</span>
                    <b>{formatPrice(m.sales)}</b>
                  </div>
                  <div className="h-2 rounded bg-bg-soft mt-1">
                    <div
                      className="h-2 rounded bg-primary"
                      style={{
                        width: `${Math.min(100, (m.sales / Math.max(...data.monthlySales.map((x) => x.sales), 1)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-light-text-muted">
              No order revenue has been recorded for this year yet.
            </p>
          )}
        </article>
        <article className="rounded-2xl border border-light-border dark:border-dark-border bg-bg-soft/50 dark:bg-dark-surface p-6">
          <h2 className="font-bold text-lg mb-4">Best-selling products</h2>
          {data.topProducts?.length ? (
            <ul className="space-y-3">
              {data.topProducts.map((p, i) => (
                <li key={p.name} className="flex justify-between text-sm">
                  <span>
                    {i + 1}. {p.name}
                  </span>
                  <b>{p.sales} sold</b>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-light-text-muted">No product sales to report yet.</p>
          )}
          <Link
            to="/admin/analytics"
            className="inline-block mt-5 text-primary text-sm font-semibold"
          >
            View analytics
          </Link>
        </article>
      </section>
      <p className="text-xs text-light-text-muted">
        Cancelled orders are excluded from sales. Figures update from database records, not
        estimates.
      </p>
    </main>
  );
};
export default AdminDashboardPage;
