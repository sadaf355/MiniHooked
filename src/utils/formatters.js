/**
 * Formats a number as USD currency.
 * @param {number} amount
 * @returns {string}
 */
export function formatPrice(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Formats an ISO date string into a clean, human-readable date.
 * @param {string|Date} date
 * @returns {string}
 */
export function formatDate(date) {
  if (!date) return "";
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * Generates a mock unique ID with a prefix.
 * @param {string} prefix
 * @returns {string}
 */
export function generateId(prefix = "id") {
  return `${prefix}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Extracts a clean Instagram username from "@name", "name",
 * "instagram.com/name", or "https://www.instagram.com/name/?hl=en".
 * Returns "" if empty or invalid.
 * @param {string} raw
 * @returns {string}
 */
export function cleanInstagramHandle(raw) {
  const value = String(raw || "").trim();
  if (!value) return "";

  let handle = value
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .replace(/^(www\.)?instagram\.com\//i, "")
    .replace(/^https?:\/\/(www\.)?ig\.me\/m\//i, "")
    .replace(/^(www\.)?ig\.me\/m\//i, "")
    .replace(/^@+/, "");

  handle = (handle.split(/[/?#]/)[0] || "").trim().replace(/^@+/, "");
  if (!handle || !/^[a-zA-Z0-9._]+$/.test(handle)) {
    return "";
  }
  return handle;
}

/**
 * Returns the Instagram profile URL for a configured handle, or "" if invalid/unset.
 * @param {string} raw
 * @returns {string}
 */
export function instagramProfileUrl(raw) {
  const handle = cleanInstagramHandle(raw);
  return handle ? `https://instagram.com/${handle}` : "";
}

/**
 * Returns the Instagram DM URL (https://ig.me/m/<handle>) or "" if invalid/unset.
 * @param {string} raw
 * @returns {string}
 */
export function instagramDmUrl(raw) {
  const handle = cleanInstagramHandle(raw);
  return handle ? `https://ig.me/m/${handle}` : "";
}

/**
 * Resolves the canonical storefront product URL for a product or wishlist item.
 * @param {object|string} item
 * @returns {string|null}
 */
export function productPath(item) {
  if (!item) return null;
  if (typeof item === "string") {
    const trimmed = item.trim();
    return trimmed && trimmed !== "undefined" && trimmed !== "null"
      ? `/product/${trimmed}`
      : null;
  }
  const productId =
    item.productId ||
    item.product?.id ||
    item.variant?.product?.id ||
    item.variant?.productId ||
    item.id;
  if (!productId || productId === "undefined" || productId === "null") {
    return null;
  }
  return `/product/${productId}`;
}

/**
 * Formats a phone string into a safe tel: URI, or "" if no dialable digits exist.
 * @param {string} raw
 * @returns {string}
 */
export function phoneHref(raw) {
  const cleaned = String(raw || "")
    .trim()
    .replace(/[^\d+]/g, "");
  return cleaned ? `tel:${cleaned}` : "";
}

/**
 * Builds a plain-text order summary suitable for clipboard copy in admin screens.
 * @param {object} ord
 * @returns {string}
 */
export function buildOrderSummaryText(ord) {
  if (!ord) return "";
  const orderRef = (ord.id || "").slice(0, 8).toUpperCase();
  const addr = ord.shippingAddress || ord.address || {};
  const addressLine = [addr.house, addr.street, addr.area, addr.city, addr.state, addr.pincode]
    .filter(Boolean)
    .join(", ");
  const itemsText = Array.isArray(ord.items)
    ? ord.items
        .map((it) => `${it.product?.name || "Item"} x ${it.quantity || 1} (${formatPrice((it.product?.price || 0) * (it.quantity || 1))})`)
        .join("; ")
    : "";
  const lines = [
    orderRef ? `Order #${orderRef}` : "Order details",
    addr.name || ord.customerName ? `Customer: ${addr.name || ord.customerName}` : "",
    addr.phone ? `Phone: ${addr.phone}` : "",
    addressLine ? `Address: ${addressLine}` : "",
    itemsText ? `Items: ${itemsText}` : "",
    ord.total != null ? `Total: ${formatPrice(ord.total)}` : "",
  ].filter(Boolean);
  return lines.join("\n");
}

/**
 * Copies plain text to clipboard safely across modern and fallback environments.
 * @param {string} text
 * @returns {Promise<boolean>}
 */
export async function copyTextToClipboard(text) {
  if (!text) return false;
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    if (typeof document !== "undefined") {
      const el = document.createElement("textarea");
      el.value = text;
      el.setAttribute("readonly", "");
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(el);
      return ok;
    }
  } catch {
    return false;
  }
  return false;
}

/**
 * Copies a formatted reference inquiry message to clipboard before opening Instagram DM
 * (since Meta ig.me/m/ links ignore query text parameters).
 * @param {string} message
 * @param {(msg: string) => void} [onCopied]
 * @returns {Promise<boolean>}
 */
export async function copyInstagramInquiry(message, onCopied) {
  if (!message) return false;
  const ok = await copyTextToClipboard(message);
  if (ok && typeof onCopied === "function") {
    onCopied("Message copied! Paste it into the Instagram chat.");
  }
  return ok;
}
