import env from "../config/env.js";

const sendEmail = async ({ to, subject, html }) => {
  if (!env.RESEND_API_KEY || !to) return false;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.EMAIL_FROM || "onboarding@resend.dev",
        to: [to],
        subject,
        html,
      }),
    });
    if (!response.ok) console.error("Resend email failed:", await response.text());
    return response.ok;
  } catch (error) {
    console.error("Resend email request failed:", error.message);
    return false;
  }
};

const escapeHtml = (value = "") =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const adminEmail = () => env.ADMIN_ALERT_EMAIL || env.ADMIN_EMAIL;

const sendTelegram = async (text) => {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return false;
  try {
    const response = await fetch(
      `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text }),
      },
    );
    if (!response.ok) console.error("Telegram alert failed:", await response.text());
    return response.ok;
  } catch (error) {
    console.error("Telegram alert request failed:", error.message);
    return false;
  }
};

export const alertAdmin = async (subject, lines) => {
  // Instant phone alert (optional) plus email. One failing never blocks the other.
  sendTelegram([subject, ...lines].join("\n"));
  return sendEmail({
    to: adminEmail(),
    subject,
    html: `<h2>${escapeHtml(subject)}</h2><ul>${lines.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul>`,
  });
};

export const sendOrderEmail = async (order, status) => {
  if (!order?.user?.email) return false;
  const id = order.id.slice(0, 8).toUpperCase();
  const titles = {
    CONFIRMED: "Your order is confirmed",
    SHIPPED: "Your order has shipped",
    DELIVERED: "Your order was delivered",
  };
  const items = (order.orderItems || [])
    .map((i) => `<li>${escapeHtml(i.variant?.product?.name || "Item")} × ${i.quantity}</li>`)
    .join("");
  return sendEmail({
    to: order.user.email,
    subject: `${titles[status] || "Order update"} — #${id}`,
    html: `<h2>${titles[status] || "Order update"}</h2><p>Hello ${escapeHtml(order.user.name)},</p><p>Order #${id} status: ${escapeHtml(status)}.</p><ul>${items}</ul><p>Total: ₹${Number(order.totalAmount || 0).toFixed(2)}</p>${order.trackingNumber ? `<p>Tracking number: ${escapeHtml(order.trackingNumber)}</p>` : ""}`,
  });
};

export const sendPasswordResetEmail = async (email, name, url) =>
  sendEmail({
    to: email,
    subject: "Reset your password",
    html: `<p>Hello ${escapeHtml(name)},</p><p>Use the secure link below to reset your password. It expires in 30 minutes.</p><p><a href="${escapeHtml(url)}">Reset password</a></p><p>If you did not request this, you can ignore this email.</p>`,
  });
