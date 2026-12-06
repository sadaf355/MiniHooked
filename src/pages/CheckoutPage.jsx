import React, { useState, useEffect } from "react";
import { usePageTitle } from "../hooks/usePageTitle";
import { Navigate, useNavigate, Link } from "react-router-dom";
import { useAuth, useCart, useOrders, useNotification, useSettings } from "../hooks";
import { Input, Button, PageBanner, YarnBallIcon } from "../components";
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
    <div className="site-container py-8 md:py-12 text-left space-y-8">
      {/* 1. SECURE CHECKOUT HEADER BANNER */}
      <PageBanner
        breadcrumbs={[
          { label: "Cart", path: "/cart" },
          { label: "Checkout", path: "/checkout" },
        ]}
        eyebrow="Secure checkout"
        title="Complete your"
        accent="order"
        subtitle="Select your delivery address and pay smoothly with UPI."
        rightSlot={
          <div className="w-20 h-20 rounded-full bg-blush-soft dark:bg-dark-bg grid place-items-center">
            <YarnBallIcon size={44} />
          </div>
        }
      />

      {/* 2. STEPS AND FORM WORKSPACE */}
      <form
        onSubmit={handlePlaceOrderSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* LEFT COLUMN: MULTI-STEP PANELS */}
        <div className="lg:col-span-8 space-y-6">
          {/* Step 1: Shipping Information */}
          <div className="p-6 border-2 border-dashed border-cherry/33 bg-cream rounded-[26px] dark:bg-dark-surface dark:border-dark-border shadow-xs space-y-5">
            <h3 className="font-serif font-bold text-[22px] text-light-text-main border-b-2 border-dashed border-cherry/20 dark:border-dark-border pb-3 flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-cherry text-ivory flex items-center justify-center text-sm font-bold font-sans">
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
                    <div className="flex justify-between items-center gap-2 mb-1">
                      <strong className="font-serif font-semibold text-light-text-main break-words min-w-0">
                        {addr.fullName}
                      </strong>
                      {addr.isDefault && (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-primary shrink-0">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-light-text-muted leading-relaxed break-words [overflow-wrap:anywhere]">
                      {addr.house}, {addr.street}
                      {addr.area ? `, ${addr.area}` : ""} <br />
                      {addr.city}, {addr.state} – {addr.pincode}
                    </p>
                    <span className="block mt-1 text-xs text-light-text-muted/80 break-all">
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
                    autoComplete="name"
                    value={addressForm.fullName}
                    onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
                    required
                  />
                  <Input
                    label="Phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    value={addressForm.phone}
                    onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                    required
                  />
                  <Input
                    label="House / Flat No."
                    autoComplete="address-line1"
                    value={addressForm.house}
                    onChange={(e) => setAddressForm({ ...addressForm, house: e.target.value })}
                    required
                  />
                  <Input
                    label="Street"
                    autoComplete="street-address"
                    value={addressForm.street}
                    onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                    required
                  />
                  <Input
                    label="Area (Optional)"
                    autoComplete="address-line2"
                    value={addressForm.area}
                    onChange={(e) => setAddressForm({ ...addressForm, area: e.target.value })}
                  />
                  <Input
                    label="City"
                    autoComplete="address-level2"
                    value={addressForm.city}
                    onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                    required
                  />
                  <Input
                    label="State"
                    autoComplete="address-level1"
                    value={addressForm.state}
                    onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                    required
                  />
                  <Input
                    label="PIN Code"
                    inputMode="numeric"
                    autoComplete="postal-code"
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
                <div className="flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
                  {addresses.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowAddressForm(false)}
                      className="w-full sm:w-auto border border-light-border dark:border-dark-border px-4 min-h-11 rounded-full font-bold uppercase text-xs cursor-pointer bg-bg-warm dark:bg-dark-bg text-light-text-main"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleSaveAddress}
                    disabled={isSavingAddress}
                    className="w-full sm:w-auto bg-cherry hover:bg-cherry-deep text-ivory px-5 min-h-11 rounded-full font-bold uppercase text-xs cursor-pointer disabled:opacity-60"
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
          <div className="p-6 border-2 border-dashed border-cherry/33 bg-cream rounded-[26px] dark:bg-dark-surface dark:border-dark-border shadow-xs space-y-5">
            <h3 className="font-serif font-bold text-[22px] text-light-text-main border-b-2 border-dashed border-cherry/20 dark:border-dark-border pb-3 flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-cherry text-ivory flex items-center justify-center text-sm font-bold font-sans">
                2
              </span>
              Payment Method
            </h3>

            <div className="space-y-3">
              {PAYMENT_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className={cn(
                    "p-4 border-2 rounded-[16px] cursor-pointer text-xs relative flex items-center justify-between transition-all",
                    paymentMethod === opt.value
                      ? "border-cherry bg-blush-soft/50 dark:bg-dark-surface-hover"
                      : "border-walnut/20 dark:border-dark-border bg-white dark:bg-dark-bg",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === opt.value}
                      disabled={opt.value === "UPI" && !settings?.upiVpa}
                      onChange={() => setPaymentMethod(opt.value)}
                      className="text-cherry focus:ring-cherry w-4 h-4 cursor-pointer disabled:opacity-40"
                    />
                    <div className="text-left">
                      <strong className="text-sm text-light-text-main block">{opt.title}</strong>
                      <span className="text-xs text-light-text-muted block mt-0.5">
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
          <div className="p-6 border-2 border-dashed border-cherry/33 dark:border-dark-border rounded-[26px] bg-cream dark:bg-dark-surface shadow-xs space-y-5">
            <div className="flex justify-between items-center border-b-2 border-dashed border-cherry/20 pb-3.5">
              <h3 className="font-serif font-bold text-[22px] text-light-text-main">
                Order Summary
              </h3>
              <Link
                to="/cart"
                className="min-h-11 inline-flex items-center px-2 text-xs font-bold text-cherry dark:text-[#f27a8b] uppercase tracking-wider hover:underline"
              >
                ✏️ Edit Cart
              </Link>
            </div>

            <div className="space-y-4 max-h-48 overflow-y-auto mb-4 border-b-2 border-dashed border-cherry/20 pb-4 dark:border-dark-border pr-1">
              {cartItems.map(({ product, quantity }) => (
                <div key={product.id} className="flex gap-3 items-center text-xs">
                  {product.images?.[0] ? (
                    <img
                      src={product.images[0]}
                      alt=""
                      className="w-11 h-11 object-cover rounded-[12px] border border-walnut/15 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-[12px] border border-walnut/15 bg-oat knit flex items-center justify-center text-xs font-serif font-bold text-walnut flex-shrink-0">
                      {(product.name || "M").slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-serif italic font-medium text-sm text-light-text-main truncate">
                      {product.name}
                    </h4>
                    <span className="text-light-text-muted block text-xs mt-0.5">
                      Qty: {quantity}
                    </span>
                  </div>
                  <span className="font-bold text-sm text-light-text-main">
                    {formatPrice(product.price * quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-3 text-sm text-light-text-muted">
              <div className="flex justify-between">
                <span>Subtotal ({cartItems.reduce((acc, i) => acc + i.quantity, 0)} items)</span>
                <span className="font-bold text-light-text-main">
                  {formatPrice(cartSubtotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="font-bold text-light-text-main">
                  {isFreeShipping ? "Free Shipping" : formatPrice(shipping)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Tax</span>
                <span className="font-bold text-light-text-main">{formatPrice(tax)}</span>
              </div>
            </div>

            <div className="pt-4 border-t-[3px] border-walnut dark:border-dark-text-main flex justify-between items-baseline">
              <span className="font-serif font-bold text-[22px] text-light-text-main">Total</span>
              <span className="font-serif font-bold text-[26px] text-cherry dark:text-[#f27a8b]">
                {formatPrice(cartTotal)}
              </span>
            </div>

            <div className="bg-blush-soft dark:bg-dark-bg p-3.5 rounded-full border border-cherry/20 text-xs font-bold text-walnut dark:text-dark-text-main text-center">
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
