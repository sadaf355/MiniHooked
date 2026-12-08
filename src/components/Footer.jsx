import React from "react";
import { Link } from "react-router-dom";
import { FiInstagram, FiMail, FiPhone } from "react-icons/fi";
import { useSettings, useProducts } from "../hooks";
import { cleanInstagramHandle, instagramProfileUrl } from "../utils/formatters";

const linkClass =
  "inline-flex items-center justify-center min-h-11 min-w-11 px-3 text-[15px] text-ivory/90 hover:text-ivory hover:underline transition-colors";

export const Footer = () => {
  const { settings } = useSettings();
  const { categories } = useProducts();

  const storeName = settings?.storeName || "MiniHooked";
  const tagline = settings?.tagline || "";
  const instagramHandle = cleanInstagramHandle(settings?.instagram);
  const instagramUrl = instagramProfileUrl(settings?.instagram);
  const contactEmail = settings?.businessEmail || settings?.supportEmail || "";
  const phone = settings?.businessPhone || "";

  const hasContact = Boolean(contactEmail || phone || instagramHandle);

  return (
    <footer className="relative bg-cherry-deep text-ivory text-center pt-[60px] sm:pt-[70px] pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-[70px]">
      <div className="site-container">
        {/* Brand emblem + Huge editorial italic Lora wordmark */}
        <Link
          to="/"
          className="inline-flex flex-col items-center gap-2 font-serif italic font-medium text-[clamp(54px,12vw,150px)] leading-[0.95] tracking-[-0.04em] text-ivory hover:text-blush-soft transition-colors"
        >
          <span className="inline-flex items-center justify-center rounded-full bg-ivory/95 p-2.5 shadow-sm">
            <img src="/logo-mark.png" alt="" aria-hidden="true" className="w-11 h-11 sm:w-14 sm:h-14 object-contain" />
          </span>
          <span>{storeName}</span>
        </Link>

        {tagline && (
          <p className="mt-4 text-[15px] text-ivory/85 max-w-md mx-auto leading-relaxed">
            {tagline}
          </p>
        )}

        {/* Tidy link columns row */}
        <div
          className={`mt-12 grid grid-cols-1 ${
            hasContact ? "sm:grid-cols-3" : "sm:grid-cols-2"
          } gap-8 max-w-3xl mx-auto text-center`}
        >
          <div>
            <h4 className="text-sm font-serif font-bold uppercase tracking-wider text-blush-soft mb-2">
              Shop
            </h4>
            <ul className="flex flex-col items-center text-[15px]">
              <li>
                <Link to="/shop" className={linkClass}>
                  All products
                </Link>
              </li>
              {categories.slice(0, 4).map((cat) => (
                <li key={cat.id}>
                  <Link to={`/category/${cat.slug}`} className={linkClass}>
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/custom-order" className={linkClass}>
                  Custom orders
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-serif font-bold uppercase tracking-wider text-blush-soft mb-2">
              Help
            </h4>
            <ul className="flex flex-col items-center text-[15px]">
              <li>
                <Link to="/faq" className={linkClass}>
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/shipping-policy" className={linkClass}>
                  Shipping
                </Link>
              </li>
              <li>
                <Link to="/refund-policy" className={linkClass}>
                  Order policy
                </Link>
              </li>
              <li>
                <Link to="/contact" className={linkClass}>
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/privacy" className={linkClass}>
                  Privacy
                </Link>
              </li>
              <li>
                <Link to="/terms" className={linkClass}>
                  Terms
                </Link>
              </li>
            </ul>
          </div>

          {hasContact && (
            <div>
              <h4 className="text-sm font-serif font-bold uppercase tracking-wider text-blush-soft mb-2">
                Get in touch
              </h4>
              <ul className="flex flex-col items-center text-[15px]">
                {contactEmail && (
                  <li>
                    <a href={`mailto:${contactEmail}`} className={linkClass}>
                      <FiMail size={15} className="mr-2" /> {contactEmail}
                    </a>
                  </li>
                )}
                {phone && (
                  <li>
                    <a href={`tel:${phone.replace(/\s/g, "")}`} className={linkClass}>
                      <FiPhone size={15} className="mr-2" /> {phone}
                    </a>
                  </li>
                )}
                {instagramUrl && (
                  <li>
                    <a
                      href={instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={linkClass}
                    >
                      <FiInstagram size={15} className="mr-2" /> Follow @{instagramHandle}
                    </a>
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-12 pt-6 border-t-2 border-dashed border-ivory/25 text-sm text-ivory/80">
          &copy; {new Date().getFullYear()} {storeName}. Handmade with care.
        </div>
      </div>
    </footer>
  );
};
