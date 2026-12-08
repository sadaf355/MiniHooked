import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FiInstagram } from "react-icons/fi";
import { QRCodeSVG } from "qrcode.react";
import { API_BASE } from "../config/api";
import { OrderService } from "../services/OrderService";
import { UploadService } from "../services/UploadService";
import { formatPrice, instagramDmUrl, copyInstagramInquiry } from "../utils/formatters";
import { useNotification } from "../hooks";
export default function PaymentPage() {
  const { id } = useParams(),
    navigate = useNavigate(),
    { showSuccess, showError } = useNotification();
  const [order, setOrder] = useState(null),
    [settings, setSettings] = useState(null),
    [utr, setUtr] = useState(""),
    [file, setFile] = useState(null),
    [busy, setBusy] = useState(false),
    [loading, setLoading] = useState(true);
  useEffect(() => {
    let ok = true;
    (async () => {
      try {
        const [o, s] = await Promise.all([
          OrderService.getOrderById(id),
          fetch(`${API_BASE}/settings`).then((x) => x.json()),
        ]);
        if (ok) {
          setOrder(o);
          setSettings(s.data?.settings || null);
        }
      } catch (e) {
        if (ok) showError(e.message);
      } finally {
        if (ok) setLoading(false);
      }
    })();
    return () => {
      ok = false;
    };
  }, [id]);
  const submit = async (e) => {
    e.preventDefault();
    if (!utr.trim()) {
      showError("Enter your UTR/reference number.");
      return;
    }
    setBusy(true);
    try {
      let screenshot = null;
      if (file) {
        screenshot = await UploadService.uploadPaymentProof(file);
      }
      await OrderService.submitPaymentProof(id, utr, screenshot);
      showSuccess("Payment details submitted. The store will verify your payment.");
      navigate("/customer/dashboard?tab=orders");
    } catch (e) {
      showError(e.message);
    } finally {
      setBusy(false);
    }
  };
  if (loading) {
    return (
      <main className="site-container min-h-[50dvh] flex items-center justify-center p-6 md:p-10 text-light-text-muted">
        Loading payment details…
      </main>
    );
  }
  if (!order) {
    return (
      <main className="site-container min-h-[50dvh] flex items-center justify-center p-6 md:p-10 text-light-text-muted">
        Order not found.
      </main>
    );
  }
  const vpa = settings?.upiVpa;
  const igDmUrl = instagramDmUrl(settings?.instagram);
  const payee = settings?.storeName || "Store";
  const amount = Number(order.total || 0).toFixed(2);
  const upi = `upi://pay?pa=${encodeURIComponent(vpa || "")}&pn=${encodeURIComponent(payee)}&am=${amount}&cu=INR&tn=${encodeURIComponent(`Order ${id}`)}`;
  return (
    <main className="site-container max-w-3xl py-8 md:py-12 space-y-6">
      <header className="text-center md:text-left">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-light-text-main">
          Complete <span className="it">UPI payment</span>
        </h1>
        <p className="text-[15px] text-light-text-muted mt-2 break-all">
          Order #{id.slice(0, 8)} · Amount {formatPrice(order.total)}
        </p>
      </header>
      {order.paymentStatus === "verification_pending" || order.paymentStatus === "paid" ? (
        <section className="border-2 border-dashed border-cherry/33 dark:border-dark-border bg-cream dark:bg-dark-surface rounded-[26px] p-6">
          <h2 className="text-[22px] font-serif font-bold text-light-text-main">
            Payment details submitted
          </h2>
          <p className="text-[16px] text-light-text-muted mt-2">
            Your payment is awaiting verification. Order confirmation will follow after the store
            reviews the UTR.
          </p>
        </section>
      ) : (
        <>
          <section className="border-2 border-dashed border-cherry/33 dark:border-dark-border bg-cream dark:bg-dark-surface rounded-[26px] p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-light-text-muted">
                Pay exactly
              </p>
              <p className="text-[30px] font-serif font-bold my-2 text-cherry dark:text-[#f27a8b]">
                {formatPrice(order.total)}
              </p>
              <p className="text-sm text-light-text-main break-all">
                UPI ID: <b>{vpa || "Not configured by store"}</b>
              </p>
              {vpa && (
                <a
                  className="inline-flex items-center justify-center w-full sm:w-auto mt-4 rounded-full bg-cherry hover:bg-cherry-deep text-ivory px-6 min-h-11 text-sm font-bold transition-colors"
                  href={upi}
                >
                  Pay with UPI app
                </a>
              )}
            </div>
            {vpa ? (
              <div
                className="mx-auto rounded-[20px] bg-white p-4 border-2 border-walnut/15 max-w-full flex items-center justify-center"
                role="img"
                aria-label="UPI QR code for exact order amount"
              >
                <QRCodeSVG
                  value={upi}
                  size={220}
                  level="M"
                  className="w-[200px] h-[200px] sm:w-[220px] sm:h-[220px] max-w-full"
                />
              </div>
            ) : (
              <p className="text-sm text-cherry dark:text-[#f27a8b] font-semibold">
                The store has not configured its UPI ID yet. Contact the store before transferring
                money.
              </p>
            )}
          </section>
          {order.paymentRejectionReason && (
            <p className="text-sm font-bold text-cherry dark:text-[#f27a8b]">
              Previous submission rejected: {order.paymentRejectionReason}
            </p>
          )}
          <form
            onSubmit={submit}
            className="border-2 border-dashed border-cherry/33 dark:border-dark-border bg-cream dark:bg-dark-surface rounded-[26px] p-4 sm:p-6 space-y-4"
          >
            <h2 className="text-[22px] font-serif font-bold text-light-text-main">
              Submit payment proof
            </h2>
            <label className="block text-sm font-semibold text-light-text-main">
              UTR / transaction reference
              <input
                value={utr}
                onChange={(e) => setUtr(e.target.value)}
                minLength={8}
                maxLength={30}
                required
                className="block w-full mt-1.5 min-h-11 border-2 border-walnut/20 dark:border-dark-border bg-white dark:bg-dark-bg rounded-[14px] px-4 py-2.5 text-base sm:text-sm text-light-text-main focus:border-cherry focus:outline-none"
                placeholder="Enter UTR"
              />
            </label>
            <label className="block text-sm font-semibold text-light-text-main">
              Payment screenshot (optional)
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(e) => {
                  const picked = e.target.files?.[0] || null;
                  if (picked && picked.size > 5 * 1024 * 1024) {
                    showError("Screenshot must be 5 MB or smaller.");
                    e.target.value = "";
                    setFile(null);
                  } else setFile(picked);
                }}
                className="block w-full mt-2 text-sm text-light-text-muted max-w-full"
              />
            </label>
            <button
              disabled={busy || !vpa}
              className="w-full sm:w-auto rounded-full bg-cherry hover:bg-cherry-deep text-ivory px-7 py-3 min-h-11 text-sm font-bold disabled:opacity-50 transition-colors cursor-pointer"
            >
              {busy ? "Submitting…" : "Submit for verification"}
            </button>
          </form>
        </>
      )}
      {igDmUrl && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[22px] border-2 border-dashed border-cherry/25 dark:border-dark-border bg-ivory/70 dark:bg-dark-bg/50 px-5 py-4">
          <p className="text-sm text-light-text-muted">
            Have a question about payment or your order? Track progress in My Orders anytime.
          </p>
          <a
            href={igDmUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              copyInstagramInquiry(
                `Hi! I have a question about Order #${id.slice(0, 8).toUpperCase()} (${formatPrice(order.total)}).`,
                showSuccess,
              )
            }
            className="inline-flex items-center justify-center gap-2 shrink-0 rounded-full border-2 border-walnut dark:border-dark-border text-light-text-main hover:bg-walnut hover:text-ivory px-5 min-h-11 text-sm font-bold transition-colors"
          >
            <FiInstagram size={16} />
            <span>Message us on Instagram</span>
          </a>
        </div>
      )}
    </main>
  );
}
