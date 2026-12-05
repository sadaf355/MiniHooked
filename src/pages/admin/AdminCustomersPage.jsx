import React, { useState, useEffect } from "react";
import { Badge, SectionHeader } from "../../components";
import { UserService } from "../../services";
import { useNotification } from "../../hooks";
import { formatPrice, formatDate } from "../../utils/formatters";

export const AdminCustomersPage = () => {
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { showSuccess, showError } = useNotification();

  const loadCustomers = () => {
    setIsLoading(true);
    UserService.getCustomers()
      .then(setCustomers)
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const handleToggleBlock = async (customer) => {
    const nextBlocked = customer.status !== "blocked";
    const ok = await UserService.setCustomerBlockedStatus(customer.id, nextBlocked);
    if (ok) {
      showSuccess(nextBlocked ? "Customer blocked." : "Customer unblocked.");
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === customer.id ? { ...c, status: nextBlocked ? "blocked" : "active" } : c,
        ),
      );
    } else {
      showError("Couldn't update that customer's status.");
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-6 py-10 space-y-8 text-left">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-6 dark:border-dark-border">
        <div>
          <h1 className="text-3xl font-serif font-semibold text-light-text-main mt-1">
            Customer Accounts
          </h1>
          <p className="text-xs text-light-text-muted mt-1">
            {customers.length} registered customer{customers.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {isLoading ? (
        <p className="text-xs text-light-text-muted text-center py-16">Loading customers...</p>
      ) : customers.length === 0 ? (
        <p className="text-xs text-light-text-muted text-center py-16">
          No customers have registered yet.
        </p>
      ) : (
        <div className="w-full max-w-full overflow-x-auto border border-light-border rounded-3xl bg-bg-warm dark:border-dark-border dark:bg-dark-surface">
          <table className="w-full min-w-[720px] text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-light-border dark:border-dark-border text-light-text-muted font-bold uppercase tracking-wider bg-bg-soft/50 dark:bg-dark-bg/40">
                <th className="p-4">Customer Details</th>
                <th className="p-4">Contact</th>
                <th className="p-4">Total Orders</th>
                <th className="p-4">Total Spent</th>
                <th className="p-4">Wishlist Items</th>
                <th className="p-4">Member Since</th>
                <th className="p-4 text-right">Account Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border/40 dark:divide-dark-border/40 text-light-text-muted">
              {customers.map((c) => (
                <tr
                  key={c.id}
                  className="hover:bg-bg-soft/5 transition-colors dark:hover:bg-dark-surface-hover/20"
                >
                  <td className="p-4 flex items-center gap-3">
                    {c.avatar ? (
                      <img
                        src={c.avatar}
                        alt=""
                        className="w-10 h-10 object-cover rounded-full border shadow-xs"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0">
                        {c.name?.[0] || "?"}
                      </div>
                    )}
                    <div>
                      <strong className="text-sm font-serif text-light-text-main block">
                        {c.name}
                      </strong>
                      <span className="text-[10px] text-light-text-muted font-mono block mt-0.5">
                        ID: {c.id.slice(0, 8)}
                      </span>
                    </div>
                  </td>
                  <td className="p-4 leading-relaxed font-semibold">
                    <span className="text-light-text-main block">{c.email}</span>
                    <span className="text-light-text-muted block text-[10px]">
                      {c.phone || "No phone on file"}
                    </span>
                  </td>
                  <td className="p-4 font-semibold text-light-text-main text-sm">
                    {c.ordersCount} orders
                  </td>
                  <td className="p-4 font-serif font-semibold text-light-text-main text-sm">
                    {formatPrice(c.totalSpend)}
                  </td>
                  <td className="p-4 font-semibold">{c.wishlistCount} saved</td>
                  <td className="p-4">{formatDate(c.joinedDate)}</td>
                  <td className="p-4 text-right">
                    <button onClick={() => handleToggleBlock(c)} className="min-h-11 inline-flex items-center px-1 cursor-pointer">
                      <Badge variant={c.status === "active" ? "success" : "error"}>
                        {c.status}
                      </Badge>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminCustomersPage;
