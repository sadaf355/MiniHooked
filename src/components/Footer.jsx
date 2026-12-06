import React from "react";
import { Link } from "react-router-dom";
import { FiInstagram, FiMail, FiPhone } from "react-icons/fi";
import { useSettings, useProducts } from "../hooks";

const linkClass =
  "inline-flex items-center min-h-11 text-[#e8ddd0] hover:text-white transition-colors";

export const Footer = () => {
  const { settings } = useSettings();
  const { categories } = useProducts();

  const storeName = settings?.storeName || "Our Store";
  const tagline = settings?.tagline || "";
  const instagramHandle = settings?.instagram || "";
  const contactEmail = settings?.businessEmail || settings?.supportEmail || "";
  const phone = settings?.businessPhone || "";

  return (
    <footer className="relative bg-ink text-[#f1e7da] border-t-4 border-dashed border-[#6b564d] pt-16 pb-24 md:pb-12 text-left">
      <div className="max-w-7xl mx-auto px-6 md:px-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="flex flex-col gap-4">
          <Link to="/" className="min-h-11 inline-flex items-center text-2xl font-serif font-semibold text-[#fbf6ee]">
            {storeName}
          </Link>
          {tagline && <p className="text-sm text-[#e8ddd0] leading-relaxed max-w-xs">{tagline}</p>}
        </div>

        <div>
          <h4 className="text-sm font-bold text-[#fbf6ee] mb-3">Shop</h4>
          <ul className="flex flex-col text-sm">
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
          <h4 className="text-sm font-bold text-[#fbf6ee] mb-3">Help</h4>
          <ul className="flex flex-col text-sm">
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

        {(contactEmail || phone || instagramHandle) && (
          <div>
            <h4 className="text-sm font-bold text-[#fbf6ee] mb-3">Get in touch</h4>
            <ul className="flex flex-col text-sm">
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
              {instagramHandle && (
                <li>
                  <a
                    href={`https://instagram.com/${instagramHandle.replace("@", "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    <FiInstagram size={15} className="mr-2" /> {instagramHandle}
                  </a>
                </li>
              )}
            </ul>
          </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-10 mt-12 pt-6 border-t border-[#5a4a44] text-sm text-[#d8cabb]">
        &copy; {new Date().getFullYear()} {storeName}. Handmade with care.
      </div>
    </footer>
  );
};
