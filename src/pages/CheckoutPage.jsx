import React, { useState, useEffect } from "react";
import { usePageTitle } from "../hooks/usePageTitle";
import { Navigate, useNavigate, Link } from "react-router-dom";
import { useAuth, useCart, useOrders, useNotification, useSettings } from "../hooks";
import { Input, Button } from "../components";
import { formatPrice } from "../utils/formatters";
import { FiLock, FiPlus } from "react-icons/fi";
import { cn } from "../utils/cn";

const PAYMENT_OPTIONS = [
  {
    value: "UPI",
    title: "UPI (Google Pay, Paytm, PhonePe)",
    subtitle: "Scan our UPI QR code or use the UPI button; your order ships once payment is verified.",
  },
];

const emptyAddressForm = {
  fullName: "",
  phone: "",
  house: "",
  street: "",
  area: "",
  city: "",
  state: "",
  pincode: "",
  landmark: "",
};

export const CheckoutPage = () => {
  usePageTitle("Checkout");
  const { user, isAuthenticated, addAddress } = useAuth();
  const { cartItems, cartSubtotal, shipping, tax, cartTotal, clearCart } = useCart();
  const { addOrder } = useOrders();
  const { showSuccess, showError } = useNotification();
  const { settings } = useSettings();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const addresses = user?.addresses || [];

  const [selectedAddressId, setSelectedAddressId] = useState(
    addresses.find((a) => a.isDefault)?.id || addresses[0]?.id || null,
  );
  const [showAddressForm, setShowAddressForm] = useState(addresses.length === 0);

  useEffect(() => {
    if (addresses.length > 0 && !addresses.some((a) => a.id === selectedAddressId)) {
      setSelectedAddressId(addresses.find((a) => a.isDefault)?.id || addresses[0].id);
      setShowAddressForm(false);
    }
  }, [addresses, selectedAddressId]);
  const [addressForm, setAddressForm] = useState(emptyAddressForm);
  const [isSavingAddress, setIsSavingAddress] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  // Enforce auth & cart check
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: "/checkout" }} replace />;
  }
  if (cartItems.length === 0 && !orderPlaced) {
    return <Navigate to="/cart" replace />;
  }

  const isFreeShipping = shipping === 0;

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    setIsSavingAddress(true);
    try {
      const res = await addAddress(addressForm);
      if (res.success) {
        const newAddr = res.user?.addresses?.[res.user.addresses.length - 1];
        if (newAddr) setSelectedAddressId(newAddr.id);
        setAddressForm(emptyAddressForm);
        setShowAddressForm(false);
        showSuccess("Address saved.");
      } else {
        showError(res.message || "Couldn't save that address. Please check the details.");
      }
    } finally {
      setIsSavingAddress(false);
    }
  };

  const handlePlaceOrderSubmit = async (e) => {
    e.preventDefault();

    if (!selectedAddressId) {
      showError("Please select or add a delivery address.");
      return;
    }

    if (!settings?.upiVpa) {
      showError("UPI payments are not configured yet. Please check back soon.");
      return;
    }

    setIsSubmitting(true);
    try {
      const newOrder = await addOrder({
        shippingAddress: { id: selectedAddressId },
        paymentMethod,
        notes: deliveryNotes || null,
      });

      if (newOrder) {
        setOrderPlaced(true);
        await clearCart();
        showSuccess("Order placed successfully! Complete UPI payment to confirm.");
        navigate(
          newOrder.paymentMethod === "UPI"
            ? `/customer/payment/${newOrder.id}`
            : "/customer/dashboard?tab=orders",
          { replace: true },
        );
      } else {
        showError("We couldn't place your order. Please check your details and try again.");
      }
    } catch (err) {
      showError(err.message || "We couldn't place your order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-6 md:px-12 py-10 bg-bg-warm/15 text-left space-y-8">
      {/* 1. SECURE CHECKOUT HEADER BANNER */}
      <div className="relative rounded-[2.5rem] overflow-hidden border border-light-border dark:border-dark-border bg-bg-soft/40 dark:bg-dark-surface shadow-xs flex flex-col md:flex-row items-stretch min-h-[12rem]">
        <div className="p-8 flex-1 flex flex-col justify-center space-y-2">
          <div className="text-[10px] md:text-xs font-semibold text-light-text-muted flex items-center gap-1.5">
            <Link to="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <span>&gt;</span>
            <Link to="/cart" className="hover:text-primary transition-colors">
              Cart
            </Link>
            <span>&gt;</span>
            <span className="text-light-text-main font-bold">Checkout</span>
          </div>
          <h1 className="text-3xl font-serif font-normal text-light-text-main leading-none mt-2 flex items-center gap-2">
            Checkout <FiLock className="text-light-text-muted/65" size={20} />
          </h1>
        </div>

        <div className="w-full md:w-2/5 min-h-[8rem] md:min-h-auto relative bg-blush knit dark:bg-dark-surface-hover border-t md:border-t-0 md:border-l border-light-border dark:border-dark-border overflow-hidden">
          <div
            className="absolute inset-0 grid place-items-center text-5xl"
            aria-label="Checkout image placeholder"
          >
            🧶
          </div>
        </div>
      </div>

      {/* 2. STEPS AND FORM WORKSPACE */}
      <form
        onSubmit={handlePlaceOrderSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* LEFT COLUMN: MULTI-STEP PANELS */}
        <div className="lg:col-span-8 space-y-6">
          {/* Step 1: Shipping Information */}
          <div className="p-6 border border-light-border bg-bg-soft/40 rounded-3xl dark:bg-dark-surface dark:border-dark-border shadow-xs space-y-5">
            <h3 className="font-serif font-normal text-base text-light-text-main border-b border-light-border dark:border-dark-border pb-3 flex items-center gap-3">
              <span className="w-6 h-6 rounded-full bg-primary text-[#fbf6ee] flex items-center justify-center text-xs font-bold font-sans">
                1
              </span>
              Shipping Information
            </h3>

            {addresses.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className={cn(
                      "p-4 border rounded-2xl cursor-pointer text-xs relative text-left transition-all",
                      selectedAddressId === addr.id
                        ? "border-primary bg-blush/35 dark:bg-dark-surface-hover"
                        : "border-light-border dark:border-dark-border",
                    )}
                    onClick={() => {
                      setSelectedAddressId(addr.id);
                      setShowAddressForm(false);
                    }}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <strong className="font-serif font-semibold text-light-text-main">
                        {addr.fullName}
                      </strong>
                      {addr.isDefault && (
                        <span className="text-[8px] font-bold uppercase tracking-wider text-primary">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-light-text-muted leading-relaxed">
                      {addr.house}, {addr.street}
                      {addr.area ? `, ${addr.area}` : ""} <br />
                      {addr.city}, {addr.state} – {addr.pincode}
                    </p>
                    <span className="block mt-1 text-[10px] text-light-text-muted/80">
                      Phone: {addr.phone}
                    </span>
                  </div>
                ))}

                {!showAddressForm && (
                  <button
                    type="button"
                    onClick={() => setShowAddressForm(true)}
                    className="border border-dashed border-light-border hover:border-primary rounded-2xl flex items-center justify-center gap-1.5 p-6 text-center cursor-pointer text-xs text-light-text-muted/65 hover:text-primary transition-colors"
                  >
                    <FiPlus /> Add New Address
                  </button>
                )}
              </div>
            )}

            {showAddressForm && (
              <div className="bg-bg-soft/50 dark:bg-dark-bg/30 p-4 rounded-2xl space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Full Name"
                    value={addressForm.fullName}
                    onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
                    required
                  />
                  <Input
                    label="Phone"
                    value={addressForm.phone}
                    onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                    required
                  />
                  <Input
                    label="House / Flat No."
                    value={addressForm.house}
                    onChange={(e) => setAddressForm({ ...addressForm, house: e.target.value })}
                    required
                  />
                  <Input
                    label="Street"
                    value={addressForm.street}
                    onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                    required
                  />
                  <Input
                    label="Area (Optional)"
                    value={addressForm.area}
                    onChange={(e) => setAddressForm({ ...addressForm, area: e.target.value })}
                  />
                  <Input
                    label="City"
                    value={addressForm.city}
                    onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                    required
                  />
                  <Input
                    label="State"
                    value={addressForm.state}
                    onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                    required
                  />
                  <Input
                    label="PIN Code"
                    value={addressForm.pincode}
                    onChange={(e) => setAddressForm({ ...addressForm, pincode: e.target.value })}
                    required
                  />
                  <Input
                    label="Landmark (Optional)"
                    value={addressForm.landmark}
                    onChange={(e) => setAddressForm({ ...addressForm, landmark: e.target.value })}
                  />
                </div>
                <div className="flex gap-2 justify-end">
                  {addresses.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowAddressForm(false)}
                      className="border border-light-border dark:border-dark-border px-4 min-h-11 rounded-full font-bold uppercase text-xs cursor-pointer bg-bg-warm dark:bg-dark-bg text-light-text-main"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleSaveAddress}
                    disabled={isSavingAddress}
                    className="bg-primary hover:bg-primary-hover text-[#fbf6ee] px-5 min-h-11 rounded-full font-bold uppercase text-xs cursor-pointer disabled:opacity-60"
                  >
                    {isSavingAddress ? "Saving..." : "Save Address"}
                  </button>
                </div>
              </div>
            )}

            <Input
              label="Delivery Instructions (Optional)"
              placeholder="e.g. Leave at door, call before delivery, etc."
              value={deliveryNotes}
              onChange={(e) => setDeliveryNotes(e.target.value)}
            />
          </div>

          {/* Step 2: Payment Method */}
          <div className="p-6 border border-light-border bg-bg-soft/40 rounded-3xl dark:bg-dark-surface dark:border-dark-border shadow-xs space-y-5">
            <h3 className="font-serif font-normal text-base text-light-text-main border-b border-light-border dark:border-dark-border pb-3 flex items-center gap-3">
              <span className="w-6 h-6 rounded-full bg-primary text-[#fbf6ee] flex items-center justify-center text-xs font-bold font-sans">
                2
              </span>
              Payment Method
            </h3>

            <div className="space-y-3">
              {PAYMENT_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className={cn(
                    "p-4 border rounded-2xl cursor-pointer text-xs relative flex items-center justify-between transition-all",
                    paymentMethod === opt.value
                      ? "border-primary bg-blush/35 dark:bg-dark-surface-hover"
                      : "border-light-border dark:border-dark-border",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === opt.value}
                      disabled={opt.value === "UPI" && !settings?.upiVpa}
                      onChange={() => setPaymentMethod(opt.value)}
                      className="text-primary focus:ring-primary w-4 h-4 cursor-pointer disabled:opacity-40"
                    />
                    <div className="text-left">
                      <strong className="text-light-text-main block">{opt.title}</strong>
                      <span className="text-[10px] text-light-text-muted block mt-0.5">
                        {opt.value === "UPI" && !settings?.upiVpa
                          ? "Unavailable until the store configures its UPI ID in Settings."
                          : opt.subtitle}
                      </span>
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: ORDER SUMMARY */}
        <div className="lg:col-span-4 space-y-6">
          <div className="p-6 border border-light-border dark:border-dark-border rounded-3xl bg-bg-soft/40 dark:bg-dark-surface shadow-xs space-y-5">
            <div className="flex justify-between items-center border-b pb-3.5">
              <h3 className="font-serif font-normal text-base text-light-text-main">
                Order Summary
              </h3>
              <Link
                to="/cart"
                className="text-[10px] font-bold text-primary uppercase tracking-wider hover:underline"
              >
                ✏️ Edit Cart
              </Link>
            </div>

            <div className="space-y-4 max-h-48 overflow-y-auto mb-4 border-b pb-4 dark:border-dark-border pr-1">
              {cartItems.map(({ product, quantity }) => (
                <div key={product.id} className="flex gap-3 items-center text-xs">
                  {product.images?.[0] ? (
                    <img
                      src={product.images[0]}
                      alt=""
                      className="w-10 h-10 object-cover rounded-lg border flex-shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-lg border bg-blush knit flex items-center justify-center text-xs font-serif text-ink/60 flex-shrink-0">
                      {(product.name || "M").slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-serif font-normal text-light-text-main truncate">
                      {product.name}
                    </h4>
                    <span className="text-light-text-muted block text-[10px] mt-0.5">
                      Qty: {quantity}
                    </span>
                  </div>
                  <span className="font-serif font-normal text-light-text-main">
                    {formatPrice(product.price * quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-3 text-xs text-light-text-muted border-b pb-4 mb-4 dark:border-dark-border">
              <div className="flex justify-between">
                <span>Subtotal ({cartItems.reduce((acc, i) => acc + i.quantity, 0)} items)</span>
                <span className="font-semibold text-light-text-main">
                  {formatPrice(cartSubtotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="font-semibold text-light-text-main">
                  {isFreeShipping ? "Free Shipping" : formatPrice(shipping)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Tax</span>
                <span className="font-semibold text-light-text-main">{formatPrice(tax)}</span>
              </div>
            </div>

            <div className="flex justify-between items-baseline mb-4">
              <span className="font-semibold text-xs text-light-text-main">Total Amount</span>
              <span className="font-serif font-normal text-xl text-light-text-main">
                {formatPrice(cartTotal)}
              </span>
            </div>

            <div className="bg-bg-soft p-3.5 rounded-2xl border text-[9px] font-bold text-light-text-muted space-y-1 text-center">
              <span>
                {isFreeShipping
                  ? "🎉 You've unlocked FREE shipping!"
                  : settings?.freeShippingAbove
                    ? `Orders over ${formatPrice(settings.freeShippingAbove)} ship free.`
                    : "Standard shipping applies."}
              </span>
            </div>

            <Button
              type="submit"
              variant="primary"
              fullWidth
              size="lg"
              loading={isSubmitting}
              disabled={!settings?.upiVpa}
            >
              Place Order →
            </Button>

            <div className="pt-4 border-t border-light-border/40 grid grid-cols-3 gap-2.5 text-[8px] font-bold uppercase text-light-text-muted tracking-wider text-center">
              <div>🛡️ UPI Verified</div>
              <div>🧶 Made to Order</div>
              <div>❤️ Handcrafted</div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CheckoutPage;
