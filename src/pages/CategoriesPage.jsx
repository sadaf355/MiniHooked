import React, { useState, useEffect } from "react";
import { usePageTitle } from "../hooks/usePageTitle";
import { Link } from "react-router-dom";
import { useProducts, useNotification, useSettings } from "../hooks";
import { Button, EmptyState } from "../components";
import { FiArrowRight, FiMail } from "react-icons/fi";

const CATEGORY_MAP = {
  plushies: {
    icon: "🧸",
    desc: "Cuddly companions made to bring joy.",
  },
  flowers: {
    icon: "🌸",
    desc: "Everlasting blooms that never fade.",
  },
  bouquets: {
    icon: "💐",
    desc: "Handcrafted bouquets for every occasion.",
  },
  keychains: {
    icon: "🔑",
    desc: "Cute little charms to carry everywhere.",
  },
  bags: {
    icon: "👜",
    desc: "Stylish, functional and uniquely handmade.",
  },
  "custom-orders": {
    icon: "💖",
    desc: "Your ideas, our hands, beautifully crafted.",
  },
};

export const CategoriesPage = () => {
  usePageTitle("Categories");
  const { categories } = useProducts();
  const { showSuccess } = useNotification();
  const { settings } = useSettings();
  const storeName = settings?.storeName || "our store";
  const [emailInput, setEmailInput] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (emailInput.trim()) {
      showSuccess(`Welcome to the ${storeName} family! Check your inbox soon.`);
      setEmailInput("");
    }
  };

  const finalCategories = categories;

  return (
    <div className="flex flex-col w-full bg-bg-warm dark:bg-dark-bg text-left">
      {/* 1. TOP LANDSCAPE HERO BANNER WITH COLLAGE IMAGE */}
      <section className="relative w-full overflow-hidden py-16 bg-bg-soft border-b border-light-border/40">
        <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <h1 className="text-3xl md:text-5xl font-serif font-semibold text-light-text-main flex items-center gap-2">
              Shop by Category <span className="text-primary text-2xl">❤️</span>
            </h1>
            <div className="h-0.5 w-16 bg-primary/30" />
            <p className="text-sm md:text-base text-light-text-muted leading-relaxed font-normal">
              Explore our handmade crochet creations, each made with love, care and the finest
              yarns.
            </p>
          </div>

          <div className="lg:col-span-7 flex justify-center">
            <div className="relative w-full aspect-[21/9] overflow-hidden rounded-[2rem] border border-light-border dark:border-dark-border shadow-xs bg-bg-soft/10">
              <div
                className="w-full h-full grid place-items-center bg-blush knit dark:bg-dark-surface text-6xl"
                aria-label="Category artwork placeholder"
              >
                🧶
              </div>
              <div className="absolute bottom-4 right-4 bg-bg-warm/95 dark:bg-dark-surface/95 text-[10px] font-bold px-3 py-1 text-light-text-main rounded-md border border-light-border dark:border-dark-border shadow-xs select-none">
                Made with love ♡
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CATEGORIES GRID OR EMPTY STATE */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-16 w-full">
        {finalCategories.length === 0 ? (
          <EmptyState
            title="Collections coming soon"
            description="We are adding handmade categories shortly. Meanwhile, browse our shop or request a custom piece."
            action={
              <Link to="/custom-order">
                <Button variant="primary">Request a Custom Piece</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
            {finalCategories.map((cat) => {
              const mapped = CATEGORY_MAP[cat.slug] || {
                icon: "✨",
                desc: cat.description || "Uniquely designed",
              };
              const pathId = cat.slug || cat.id;
              const linkPath =
                cat.slug === "custom-orders" ? "/custom-order" : `/category/${pathId}`;

              return (
                <div
                  key={cat.id}
                  className="group relative bg-bg-soft/40 dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-[2rem] overflow-hidden shadow-xs hover:shadow-sm transition-all flex flex-col"
                >
                  {/* Collage Image crop */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-blush knit dark:bg-dark-surface-hover">
                    {cat.image ? (
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-103"
                      />
                    ) : (
                      <div className="w-full h-full grid place-items-center text-4xl font-serif text-ink/60">
                        {cat.name.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                  </div>

                  {/* Content block with circular icon label */}
                  <div className="p-6 flex-1 flex flex-col justify-between relative">
                    <div className="absolute -top-6 left-6 w-12 h-12 bg-bg-warm dark:bg-dark-bg rounded-full flex items-center justify-center text-lg shadow-sm border border-light-border dark:border-dark-border select-none">
                      {mapped.icon}
                    </div>

                    <div className="pt-6">
                      <h3 className="text-lg font-serif font-semibold text-light-text-main group-hover:text-primary transition-colors">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-light-text-muted leading-relaxed mt-2 font-normal">
                        {mapped.desc}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between pt-4 border-t border-light-border/40 dark:border-dark-border/40">
                      <Link
                        to={linkPath}
                        className="min-h-11 inline-flex items-center text-xs font-bold uppercase tracking-widest text-light-text-muted group-hover:text-primary transition-colors gap-1"
                      >
                        Shop Now
                      </Link>
                      <Link
                        to={linkPath}
                        aria-label={`Browse ${cat.name}`}
                        className="min-w-11 min-h-11 rounded-full bg-blush/60 dark:bg-dark-bg group-hover:bg-primary text-primary group-hover:text-[#fbf6ee] flex items-center justify-center transition-all"
                      >
                        <FiArrowRight size={15} />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. VALUES ROW BANNER */}
      <section className="bg-bg-soft border-y border-light-border/40 py-12 w-full dark:border-dark-border dark:bg-dark-surface/10 text-center">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 text-center justify-center">
            {[
              {
                icon: "🧸",
                title: "100% Handmade",
                desc: "Every piece is carefully crafted by hand with love.",
              },
              {
                icon: "🧶",
                title: "Premium Materials",
                desc: "We use the softest yarns and highest quality.",
              },
              {
                icon: "❤️",
                title: "Made with Love",
                desc: "Thoughtful making for meaningful gifting.",
              },
              {
                icon: "🎁",
                title: "Perfect for Gifting",
                desc: "Beautifully packaged and ready to delight.",
              },
              {
                icon: "🚚",
                title: "Fast & Safe Shipping",
                desc: "Worldwide shipping with care and tracking.",
              },
            ].map((item, idx) => (
              <div key={idx} className="flex flex-col items-center gap-2 leading-relaxed">
                <span className="text-3xl mb-1">{item.icon}</span>
                <h4 className="font-serif font-semibold text-xs md:text-sm text-light-text-main">
                  {item.title}
                </h4>
                <p className="text-[10px] md:text-xs text-light-text-muted leading-relaxed max-w-[12rem] font-normal">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. CUSTOM ORDER BOARD BANNER */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-16 w-full">
        <div className="relative rounded-[3rem] border border-light-border dark:border-dark-border overflow-hidden bg-bg-soft/40 dark:bg-dark-surface shadow-xs flex flex-col lg:flex-row items-stretch">
          <div className="w-full lg:w-2/5 min-h-[14rem] lg:min-h-auto relative">
            <div className="absolute inset-0 grid place-items-center bg-blush knit dark:bg-dark-surface-hover text-6xl">
              🧶
            </div>
          </div>

          <div className="p-8 md:p-12 flex-1 flex flex-col justify-center space-y-6">
            <span className="text-[9px] uppercase tracking-[0.25em] font-bold text-primary">
              Can't find what you're looking for?
            </span>
            <h2 className="text-2xl md:text-4xl font-serif font-semibold text-light-text-main leading-snug">
              Let's create something <br /> just for you. <span>✨</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-light-border/40 dark:border-dark-border/40">
              <div>
                <span className="text-lg mb-1 block">✏️</span>
                <h4 className="font-serif font-semibold text-xs text-light-text-main">
                  1. Share Your Idea
                </h4>
                <p className="text-[10px] text-light-text-muted leading-relaxed mt-1">
                  Tell us what you have in mind.
                </p>
              </div>
              <div>
                <span className="text-lg mb-1 block">🧶</span>
                <h4 className="font-serif font-semibold text-xs text-light-text-main">
                  2. We Craft It
                </h4>
                <p className="text-[10px] text-light-text-muted leading-relaxed mt-1">
                  Our hands bring your idea to life.
                </p>
              </div>
              <div>
                <span className="text-lg mb-1 block">🎁</span>
                <h4 className="font-serif font-semibold text-xs text-light-text-main">
                  3. You Receive It
                </h4>
                <p className="text-[10px] text-light-text-muted leading-relaxed mt-1">
                  A handmade piece made just for you.
                </p>
              </div>
            </div>

            <div className="pt-4">
              <Link to="/custom-order" className="inline-block">
                <Button
                  variant="primary"
                  className="bg-primary hover:bg-primary-hover border-primary text-xs font-bold uppercase tracking-wider px-8 py-3 rounded-full"
                >
                  Start Custom Order
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. NEWSLETTER CARD */}
      <section className="bg-primary text-[#fbf6ee] py-12 px-6 md:px-12 w-full text-left relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#fbf6ee]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-8 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[#fbf6ee]/15 rounded-2xl flex items-center justify-center text-xl text-[#fbf6ee] hidden sm:flex shrink-0">
              <FiMail size={22} />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-serif font-semibold tracking-wide text-[#fbf6ee]">
                Stay Inspired <span>❤️</span>
              </h2>
              <p className="text-xs text-[#fbf6ee]/90 mt-1 max-w-md">
                Get updates on new arrivals, special offers and handmade stories.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSubscribe}
            className="flex flex-col sm:flex-row w-full lg:w-auto max-w-md gap-2 shrink-0"
          >
            <input
              type="email"
              placeholder="Enter your email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              className="min-h-11 bg-[#fbf6ee] text-[#3a2e2a] placeholder-[#5c4d46] text-xs px-4 py-3 rounded-full flex-1 focus:ring-2 focus:ring-[#fbf6ee] border-none focus:outline-none"
              required
            />
            <button
              type="submit"
              className="min-h-11 bg-ink hover:bg-ink/90 text-[#fbf6ee] text-xs font-bold uppercase tracking-wider px-6 py-3 rounded-full transition-colors cursor-pointer"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};

export default CategoriesPage;
