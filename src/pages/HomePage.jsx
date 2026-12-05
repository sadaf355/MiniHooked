import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiArrowRight, FiInstagram } from "react-icons/fi";
import { ProductCard } from "../components";
import { useProducts, useSettings } from "../hooks";
import { usePageTitle } from "../hooks/usePageTitle";

const TILE_TONES = ["bg-blush", "bg-sage-soft", "bg-lavender", "bg-sand"];

const SectionHeading = ({ eyebrow, title, to, linkLabel }) => (
  <div className="flex flex-wrap items-end justify-between gap-3 mb-8">
    <div>
      {eyebrow && (
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-highlight mb-1">
          {eyebrow}
        </p>
      )}
      <h2 className="text-3xl md:text-4xl font-serif font-normal text-light-text-main">{title}</h2>
    </div>
    {to && (
      <Link
        to={to}
        className="inline-flex items-center gap-1.5 min-h-11 text-sm font-bold text-primary hover:text-primary-hover"
      >
        {linkLabel} <FiArrowRight size={14} />
      </Link>
    )}
  </div>
);

export const HomePage = () => {
  const { products, categories } = useProducts();
  const { settings } = useSettings();
  const [currentSlide, setCurrentSlide] = useState(0);

  const heroSlides = settings?.heroSlides || [];
  const highlights = settings?.highlights || [];
  const instagramGallery = settings?.instagramGallery || [];
  const instagramHandle = settings?.instagram || "";
  const storeName = settings?.storeName || "Our store";
  const tagline = settings?.tagline || "";
  const story = (settings?.aboutPolicy || "").trim();

  usePageTitle("", tagline);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (heroSlides.length < 2) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev === heroSlides.length - 1 ? 0 : prev + 1));
    }, 6000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const featured = products.filter((p) => p.isFeatured);
  const flaggedNew = products.filter((p) => p.isNew);
  const showcase = (featured.length ? featured : flaggedNew.length ? flaggedNew : products).slice(
    0,
    4,
  );
  const showcaseTitle = featured.length ? "Customer favourites" : "Fresh off the hook";

  const slide = heroSlides[currentSlide];
  const heroTitle = slide?.title || storeName;
  const heroDesc = slide?.desc || tagline;

  return (
    <div className="flex flex-col w-full overflow-hidden bg-bg-warm dark:bg-dark-bg">
      {/* HERO */}
      <section className="max-w-7xl mx-auto w-full px-6 md:px-10 pt-6 pb-16 md:pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center"
          >
            <div className="order-2 lg:order-1">
              {slide?.tag && (
                <span className="inline-block rounded-full bg-lavender text-ink px-4 py-1.5 text-xs font-bold uppercase tracking-[0.1em] mb-5">
                  {slide.tag}
                </span>
              )}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-normal leading-[1.05] tracking-tight text-light-text-main">
                {heroTitle}
                {slide?.scriptTitle && (
                  <em className="block text-primary mt-1">{slide.scriptTitle}</em>
                )}
              </h1>
              {heroDesc && (
                <p className="mt-6 text-base md:text-lg text-light-text-muted max-w-lg leading-relaxed">
                  {heroDesc}
                </p>
              )}
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to={slide?.primaryLink || "/shop"}
                  className="inline-flex items-center justify-center min-h-12 rounded-full bg-primary hover:bg-primary-hover text-white font-bold text-sm px-8 transition-colors"
                >
                  {slide?.primaryBtn || "Shop now"}
                </Link>
                <Link
                  to={slide?.secondaryLink || "/custom-order"}
                  className="inline-flex items-center justify-center min-h-12 rounded-full border-[1.5px] border-light-text-main text-light-text-main hover:bg-light-text-main hover:text-bg-warm font-bold text-sm px-8 transition-colors"
                >
                  {slide?.secondaryBtn || "Request a custom piece"}
                </Link>
              </div>
            </div>

            <div className="order-1 lg:order-2 flex justify-center">
              <div className="relative w-full max-w-md lg:max-w-lg aspect-[4/5]">
                <div className="absolute inset-0 rounded-t-[999px] rounded-b-[2rem] overflow-hidden bg-blush knit">
                  {slide?.image && (
                    <img
                      src={slide.image}
                      alt={slide.title || storeName}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {heroSlides.length > 1 && (
          <div className="flex gap-2 mt-8">
            {heroSlides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  currentSlide === idx ? "bg-primary w-7" : "bg-primary/30 w-2.5"
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </section>

      {/* HIGHLIGHTS */}
      {highlights.length > 0 && (
        <section className="bg-bg-soft dark:bg-dark-surface">
          <div className="max-w-7xl mx-auto px-6 md:px-10 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {highlights.map((item, idx) => (
              <div key={idx} className="flex items-center gap-4">
                <span
                  className={`w-11 h-11 shrink-0 rounded-full flex items-center justify-center text-lg ${TILE_TONES[idx % TILE_TONES.length]}`}
                >
                  {item.icon}
                </span>
                <div>
                  <h3 className="font-sans font-bold text-sm text-light-text-main">{item.title}</h3>
                  {item.desc && <p className="text-sm text-light-text-muted">{item.desc}</p>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CATEGORIES */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto w-full px-6 md:px-10 pt-20">
          <SectionHeading title="Shop by category" to="/categories" linkLabel="All categories" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {categories.map((cat, idx) => (
              <Link key={cat.id} to={`/category/${cat.slug}`} className="group block">
                <div
                  className={`aspect-square rounded-3xl overflow-hidden knit ${TILE_TONES[idx % TILE_TONES.length]}`}
                >
                  {cat.image && (
                    <img
                      src={cat.image}
                      alt={cat.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                </div>
                <h3 className="mt-3 text-lg md:text-xl font-serif text-light-text-main group-hover:text-primary transition-colors">
                  {cat.name}
                </h3>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* PRODUCTS */}
      {showcase.length > 0 && (
        <section className="max-w-7xl mx-auto w-full px-6 md:px-10 pt-20">
          <SectionHeading
            eyebrow={featured.length ? "Hand-picked" : "Just made"}
            title={showcaseTitle}
            to="/shop"
            linkLabel="Shop all"
          />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {showcase.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* STORY (only when the owner has written an About text) */}
      {story && (
        <section className="max-w-7xl mx-auto w-full px-6 md:px-10 pt-20">
          <div className="rounded-[2rem] md:rounded-[2.5rem] bg-sage-soft dark:bg-dark-surface p-8 md:p-14 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            <div className="flex justify-center">
              <div className="w-full max-w-sm aspect-square rounded-full overflow-hidden bg-bg-warm knit">
                {settings?.aboutImage && (
                  <img
                    src={settings.aboutImage}
                    alt={`About ${storeName}`}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-highlight mb-2">
                Meet the maker
              </p>
              <h2 className="text-3xl md:text-4xl font-serif font-normal text-light-text-main leading-tight">
                Our story
              </h2>
              <p className="mt-5 text-base md:text-lg text-light-text-muted leading-relaxed line-clamp-6">
                {story}
              </p>
              <Link
                to="/about"
                className="mt-7 inline-flex items-center min-h-12 rounded-full bg-primary hover:bg-primary-hover text-white font-bold text-sm px-8 transition-colors"
              >
                Read more
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* CUSTOM ORDER */}
      <section className="max-w-7xl mx-auto w-full px-6 md:px-10 pt-20">
        <div className="rounded-[2rem] md:rounded-[2.5rem] bg-lavender p-8 md:p-14 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-3xl md:text-4xl font-serif font-normal text-ink leading-tight">
              Can’t find what you’re dreaming of?
            </h2>
            <p className="mt-3 text-base md:text-lg text-ink/80">
              Tell us the colours, size and occasion, and we’ll crochet it just for you.
            </p>
          </div>
          <Link
            to="/custom-order"
            className="shrink-0 inline-flex items-center justify-center min-h-12 rounded-full bg-ink hover:bg-ink/90 text-[#fbf6ee] font-bold text-sm px-8 transition-colors"
          >
            Start a custom order
          </Link>
        </div>
      </section>

      {/* INSTAGRAM */}
      {instagramGallery.length > 0 && (
        <section className="max-w-7xl mx-auto w-full px-6 md:px-10 pt-20">
          <SectionHeading eyebrow="Behind the scenes" title="From our hands to yours" />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
            {instagramGallery.map((src, idx) => (
              <div
                key={idx}
                className="group relative aspect-square rounded-2xl overflow-hidden bg-bg-soft"
              >
                <img
                  src={src}
                  alt=""
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-ink/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                  <FiInstagram size={20} />
                </div>
              </div>
            ))}
          </div>
          {instagramHandle && (
            <a
              href={`https://instagram.com/${instagramHandle.replace("@", "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center min-h-11 text-sm font-bold text-primary hover:text-primary-hover"
            >
              Follow {instagramHandle}
            </a>
          )}
        </section>
      )}

      <div className="pb-20" />
    </div>
  );
};

export default HomePage;
