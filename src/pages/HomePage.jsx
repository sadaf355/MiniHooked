import React, { useState, useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiArrowRight, FiInstagram } from "react-icons/fi";
import {
  ProductCard,
  CategoryTile,
  StitchDivider,
  ProductGridSkeleton,
  CategoryGridSkeleton,
} from "../components";
import { fadeUpInView } from "../animations";
import { useProducts, useSettings } from "../hooks";
import { usePageTitle } from "../hooks/usePageTitle";
import { formatPrice, cleanInstagramHandle, instagramProfileUrl } from "../utils/formatters";
import { cn } from "../utils/cn";

export const HomePage = () => {
  const { products, categories, loading } = useProducts();
  const { settings } = useSettings();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [slideRatios, setSlideRatios] = useState({});
  const [selectedCategory, setSelectedCategory] = useState("all");
  const heroImgRef = useRef(null);

  const heroSlides = settings?.heroSlides || [];
  const highlights = settings?.highlights || [];
  const faqs = settings?.faqs || [];
  const instagramGallery = settings?.instagramGallery || [];
  const instagramHandle = cleanInstagramHandle(settings?.instagram);
  const instagramUrl = instagramProfileUrl(settings?.instagram);
  const storeName = settings?.storeName || "MiniHooked";
  const tagline = settings?.tagline || "";
  const story = (settings?.aboutPolicy || "").trim();
  const shippingPolicy = (settings?.shippingPolicy || "").trim();
  const refundPolicy = (settings?.refundPolicy || "").trim();
  const freeShippingAbove = Number(settings?.freeShippingAbove || 0);
  const contactSummary =
    (instagramHandle ? `@${instagramHandle}` : "") ||
    settings?.businessEmail ||
    settings?.supportEmail ||
    "";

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

  useEffect(() => {
    const img = heroImgRef.current;
    if (img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0) {
      const ratio = img.naturalWidth / img.naturalHeight;
      setSlideRatios((prev) => ({ ...prev, [currentSlide]: ratio }));
    }
  }, [currentSlide, heroSlides]);

  const categoryCounts = useMemo(() => {
    const counts = {};
    categories.forEach((cat) => {
      counts[cat.id] = products.filter(
        (p) => p.categorySlug === cat.slug || p.category === cat.name,
      ).length;
    });
    return counts;
  }, [categories, products]);

  const featured = products.filter((p) => p.isFeatured);
  const flaggedNew = products.filter((p) => p.isNew);
  const defaultShowcase = featured.length ? featured : flaggedNew.length ? flaggedNew : products;

  const shownProducts = useMemo(() => {
    if (selectedCategory === "all") {
      return defaultShowcase.slice(0, 8);
    }
    return products
      .filter((p) => p.categorySlug === selectedCategory || p.category === selectedCategory)
      .slice(0, 8);
  }, [selectedCategory, defaultShowcase, products]);

  const heroPills = highlights.slice(0, 3);
  const slide = heroSlides[currentSlide];
  const heroTitle = slide?.title || storeName;
  const heroDesc = slide?.desc || tagline;
  const currentRatio = slideRatios[currentSlide];
  const isLandscape = Boolean(slide?.image && typeof currentRatio === "number" && currentRatio > 1.3);

  const handleHeroImgLoad = (e) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    if (naturalWidth > 0 && naturalHeight > 0) {
      setSlideRatios((prev) => ({
        ...prev,
        [currentSlide]: naturalWidth / naturalHeight,
      }));
    }
  };

  const timelineSteps = [
    {
      num: 1,
      title: "Pick a piece",
      text: "Choose a handmade crochet item from our shop or request custom colours.",
    },
    {
      num: 2,
      title: "Pay by UPI & enter your UTR",
      text: "Pay by UPI and enter your UTR. I confirm it, and you can follow your order in My Orders or message us on Instagram.",
    },
    {
      num: 3,
      title: "Made by hand in 4–5 days",
      text:
        shippingPolicy ||
        "Each piece is crocheted by hand once your payment is confirmed.",
    },
    {
      num: 4,
      title: "Delivered in 4–7 days",
      text: `Shipped across India by Tirupati Courier.${
        freeShippingAbove > 0 ? ` Free shipping above ${formatPrice(freeShippingAbove)}.` : ""
      }`,
    },
  ];

  const renderHeroContent = () => (
    <div className="max-w-[600px]">
      {slide?.tag && (
        <span className="inline-block rounded-full border-2 border-dashed border-cherry dark:border-[#f27a8b] bg-ivory/85 dark:bg-dark-surface/85 text-light-text-main px-4 py-1 text-xs font-bold uppercase tracking-[0.12em] mb-4">
          {slide.tag}
        </span>
      )}
      <h1 className="font-serif font-bold text-light-text-main leading-[1.05]">
        {heroTitle}
        {slide?.scriptTitle && <span className="it block mt-1">{slide.scriptTitle}</span>}
      </h1>
      {heroDesc && (
        <p className="mt-5 text-[20px] max-w-[470px] text-light-text-muted leading-relaxed">
          {heroDesc}
        </p>
      )}
      <div className="mt-7 flex flex-wrap gap-3">
        <Link
          to={slide?.primaryLink || "/shop"}
          className="inline-flex items-center justify-center min-h-12 rounded-full bg-cherry hover:bg-cherry-deep text-ivory font-bold text-[17px] px-[30px] py-[14px] border-2 border-cherry hover:border-cherry-deep hover:-translate-y-0.5 transition-all"
        >
          {slide?.primaryBtn || "Shop now"}
        </Link>
        <Link
          to={slide?.secondaryLink || "/custom-order"}
          className="inline-flex items-center justify-center min-h-12 rounded-full border-2 border-walnut dark:border-dark-border text-light-text-main hover:bg-walnut hover:text-ivory dark:hover:bg-ivory dark:hover:text-walnut font-bold text-[17px] px-[30px] py-[14px] transition-all"
        >
          {slide?.secondaryBtn || "Request a custom piece"}
        </Link>
      </div>

      {heroPills.length > 0 && (
        <div className="mt-7 flex flex-wrap gap-2.5">
          {heroPills.map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-2 rounded-full border-2 border-dashed border-cherry dark:border-[#f27a8b] bg-ivory/80 dark:bg-dark-surface/85 px-4 py-1.5 text-[14px] font-semibold text-light-text-main"
            >
              {item.icon && <span aria-hidden="true">{item.icon}</span>}
              <span>{item.title}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col w-full overflow-x-clip bg-bg-warm dark:bg-dark-bg">
      {/* A. HERO (auto-switches between landscape full-bleed & portrait arch) */}
      <section className="relative w-full overflow-hidden bg-bg-warm dark:bg-dark-bg">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            {isLandscape ? (
              <div className="relative w-full md:min-h-[min(86vh,760px)] flex flex-col md:flex-row md:items-center">
                {/* Mobile: photo on top */}
                <div className="relative w-full h-[360px] md:absolute md:inset-0 md:h-full">
                  <img
                    ref={heroImgRef}
                    src={slide.image}
                    alt={slide.title || storeName}
                    width={2400}
                    height={1200}
                    loading="eager"
                    decoding="async"
                    onLoad={handleHeroImgLoad}
                    className="w-full h-full object-cover object-top md:object-[right_center]"
                  />
                  {/* Desktop left-to-right cream/ivory fade */}
                  <div
                    aria-hidden="true"
                    className="hidden md:block absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(90deg, var(--color-bg-warm) 0%, color-mix(in srgb, var(--color-bg-warm) 85%, transparent) 30%, transparent 58%)",
                    }}
                  />
                  {/* Mobile bottom-up fade */}
                  <div
                    aria-hidden="true"
                    className="md:hidden absolute inset-x-0 bottom-0 h-32"
                    style={{
                      background:
                        "linear-gradient(180deg, transparent 0%, var(--color-bg-warm) 72%)",
                    }}
                  />
                </div>

                <div className="site-container relative z-10 -mt-12 md:mt-0 pb-14 md:py-20">
                  {renderHeroContent()}
                </div>
              </div>
            ) : (
              <div className="site-container py-12 md:py-20">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
                  {/* Text Left on desktop, second on phones */}
                  <div className="order-2 lg:order-1">{renderHeroContent()}</div>

                  {/* Arch Photo Right on desktop, first on phones */}
                  <div className="order-1 lg:order-2 flex justify-center">
                    <div className="relative w-full max-w-[260px] min-[375px]:max-w-[320px] sm:max-w-[380px] lg:max-w-[420px] [@media(max-height:500px)]:max-w-[200px] aspect-[4/5]">
                      {/* Soft Blush circle behind arch */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-6 -right-6 w-64 h-64 rounded-full bg-blush/85 dark:bg-cherry/20"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-5 -left-5 w-40 h-40 rounded-full bg-oat/75 dark:bg-dark-surface-hover"
                      />

                      <div className="relative z-10 w-full h-full rounded-t-[999px] rounded-b-[2rem] overflow-hidden bg-oat knit dark:bg-dark-surface outline-2 outline-dashed outline-cherry dark:outline-[#f27a8b] outline-offset-[8px] shadow-sm">
                        {slide?.image ? (
                          <img
                            ref={heroImgRef}
                            src={slide.image}
                            alt={slide.title || storeName}
                            width={1000}
                            height={1250}
                            loading="eager"
                            decoding="async"
                            onLoad={handleHeroImgLoad}
                            className="w-full h-full object-cover object-center"
                          />
                        ) : (
                          <div className="w-full h-full grid place-items-center text-6xl font-serif font-bold text-walnut dark:text-dark-text-main select-none">
                            {storeName.slice(0, 1).toUpperCase()}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Slide Dots if > 1 slide */}
        {heroSlides.length > 1 && (
          <div className="site-container pb-6 flex justify-center lg:justify-start gap-2 relative z-10">
            {heroSlides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentSlide(idx)}
                className="min-w-11 min-h-11 inline-flex items-center justify-center cursor-pointer"
                aria-label={`Go to slide ${idx + 1}`}
              >
                <span
                  className={cn(
                    "h-2.5 rounded-full transition-all duration-300 block",
                    currentSlide === idx ? "bg-cherry w-7" : "bg-cherry/35 w-2.5",
                  )}
                />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* B. CATEGORIES ("Shop by category") on ivory */}
      {(loading || categories.length > 0) && (
        <section className="site-section w-full bg-bg-warm dark:bg-dark-bg">
          <motion.div {...fadeUpInView} className="site-container">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="font-serif font-bold text-light-text-main">
                Shop by <span className="it">category</span>
              </h2>
              {tagline && (
                <p className="mt-3 text-[17px] text-light-text-muted">{tagline}</p>
              )}
            </div>

            {loading ? (
              <CategoryGridSkeleton count={4} />
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {categories.map((cat) => (
                  <CategoryTile
                    key={cat.id}
                    category={cat}
                    count={categoryCounts[cat.id]}
                  />
                ))}
              </div>
            )}
          </motion.div>
        </section>
      )}

      <StitchDivider />

      {/* C. PRODUCTS SHOWCASE on cream (#FFF8EE) */}
      {(loading || products.length > 0) && (
        <section className="site-section w-full bg-bg-soft dark:bg-dark-surface/60">
          <motion.div {...fadeUpInView} className="site-container">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <h2 className="font-serif font-bold text-light-text-main">
                {featured.length ? "Customer" : "Fresh off the"}{" "}
                <span className="it">{featured.length ? "favourites" : "hook"}</span>
              </h2>
            </div>

            {/* Category filter pills */}
            {categories.length > 0 && (
              <div className="flex flex-wrap justify-center gap-2.5 mb-12">
                <button
                  type="button"
                  onClick={() => setSelectedCategory("all")}
                  className={cn(
                    "min-h-11 px-[22px] py-2 rounded-full font-bold text-[15px] transition-colors cursor-pointer border-2",
                    selectedCategory === "all"
                      ? "bg-cherry text-ivory border-cherry"
                      : "border-dashed border-walnut dark:border-dark-border text-light-text-main hover:border-cherry",
                  )}
                >
                  All
                </button>
                {categories.map((cat) => {
                  const key = cat.slug || cat.name;
                  const active = selectedCategory === key;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(key)}
                      className={cn(
                        "min-h-11 px-[22px] py-2 rounded-full font-bold text-[15px] transition-colors cursor-pointer border-2",
                        active
                          ? "bg-cherry text-ivory border-cherry"
                          : "border-dashed border-walnut dark:border-dark-border text-light-text-main hover:border-cherry",
                      )}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            )}

            {loading ? (
              <ProductGridSkeleton count={4} />
            ) : (
              <div className="grid grid-cols-1 min-[340px]:grid-cols-2 lg:grid-cols-4 gap-x-[14px] gap-y-[34px] lg:gap-x-6 lg:gap-y-10 items-start">
                {shownProducts.map((product, idx) => (
                  <div
                    key={product.id}
                    className={cn(idx % 2 === 1 && "min-[340px]:mt-[26px] lg:mt-[30px]")}
                  >
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            )}

            <div className="mt-12 text-center">
              <Link
                to="/shop"
                className="inline-flex items-center justify-center gap-2 min-h-12 px-[30px] py-[14px] rounded-full border-2 border-walnut dark:border-dark-border font-bold text-[17px] text-light-text-main hover:bg-walnut hover:text-ivory dark:hover:bg-ivory dark:hover:text-walnut transition-all"
              >
                Shop all pieces <FiArrowRight size={17} />
              </Link>
            </div>
          </motion.div>
        </section>
      )}

      {/* D. STORY SECTION on blush (#F2B8C0) + 4-step order timeline */}
      {story && (
        <section className="site-section w-full bg-blush dark:bg-dark-surface text-walnut dark:text-dark-text-main">
          <motion.div {...fadeUpInView} className="site-container">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
              {/* LEFT: Arch photo (+ overlapping small tilted photo only if a 2nd story image exists) */}
              <div className="flex justify-center">
                <div className="relative w-full max-w-[420px]">
                  <div className="w-full aspect-[4/5] rounded-t-[200px] rounded-b-[28px] overflow-hidden bg-oat knit shadow-sm">
                    {settings?.aboutImage ? (
                      <img
                        src={settings.aboutImage}
                        alt={`About ${storeName}`}
                        width={600}
                        height={750}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover object-center"
                      />
                    ) : (
                      <div className="w-full h-full grid place-items-center text-5xl font-serif font-bold text-walnut select-none">
                        {storeName.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                  </div>
                  {settings?.aboutSecondaryImage && (
                    <div className="w-[48%] aspect-square rounded-2xl border-[8px] border-ivory overflow-hidden shadow-lg rotate-[4deg] -mt-20 ml-auto relative z-10 bg-oat">
                      <img
                        src={settings.aboutSecondaryImage}
                        alt=""
                        width={400}
                        height={400}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT: Story + Read more + 4-step order timeline */}
              <div>
                <h2 className="font-serif font-bold text-walnut dark:text-dark-text-main">
                  Our <span className="it !text-cherry-deep dark:!text-[#f27a8b]">story</span>
                </h2>
                <p className="mt-5 text-[17px] text-walnut/90 dark:text-dark-text-muted leading-relaxed line-clamp-6">
                  {story}
                </p>
                <div className="mt-6">
                  <Link
                    to="/about"
                    className="inline-flex items-center justify-center min-h-12 px-[30px] py-[14px] rounded-full bg-cherry hover:bg-cherry-deep text-ivory font-bold text-[17px] transition-all"
                  >
                    Read more
                  </Link>
                </div>

                {/* 4-Step Order Timeline */}
                <ol className="mt-10 space-y-6 relative before:content-[''] before:absolute before:left-[21.5px] before:top-6 before:bottom-6 before:border-l-[3px] before:border-dashed before:border-cherry dark:before:border-[#f27a8b]">
                  {timelineSteps.map((step) => (
                    <li key={step.num} className="relative pl-16 flex flex-col">
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-0 w-[46px] h-[46px] rounded-full bg-cherry text-ivory font-serif font-bold text-lg flex items-center justify-center shadow-xs"
                      >
                        {step.num}
                      </span>
                      <h3 className="text-[22px] font-serif font-bold text-walnut dark:text-dark-text-main leading-snug">
                        {step.title}
                      </h3>
                      <p className="text-[16px] text-walnut/85 dark:text-dark-text-muted mt-1 leading-relaxed">
                        {step.text}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </motion.div>
        </section>
      )}

      {/* E. CUSTOM ORDER BANNER on walnut */}
      <section className="site-section w-full bg-walnut text-ivory">
        <motion.div
          {...fadeUpInView}
          className="site-container flex flex-col md:flex-row md:items-center md:justify-between gap-8"
        >
          <div className="max-w-xl">
            <h2 className="font-serif font-bold text-ivory">
              Dreaming of something <span className="it !text-blush">custom?</span>
            </h2>
            <p className="mt-4 text-[17px] text-ivory/85 leading-relaxed">
              Share your colours, size or idea through our Custom Order form.
            </p>
          </div>
          <Link
            to="/custom-order"
            className="shrink-0 inline-flex items-center justify-center min-h-12 px-[30px] py-[14px] rounded-full bg-blush hover:bg-blush-soft text-walnut font-bold text-[17px] transition-all"
          >
            Start a custom order
          </Link>
        </motion.div>
      </section>

      {/* F. CARE / FAQ PREVIEW on cream (only when FAQs exist in Settings) */}
      {faqs.length > 0 && (
        <section className="site-section w-full bg-bg-soft dark:bg-dark-surface/60">
          <motion.div {...fadeUpInView} className="site-container">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="font-serif font-bold text-light-text-main">
                Care &amp; <span className="it">questions</span>
              </h2>
            </div>

            {/* 3 Dashed summary cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
              <div className="bg-cream dark:bg-dark-surface border-2 border-dashed border-cherry/33 dark:border-[#f27a8b]/35 rounded-[26px] p-[28px] flex flex-col justify-between">
                <div>
                  <h3 className="text-[22px] font-serif font-bold text-light-text-main">
                    Order policy
                  </h3>
                  <p className="mt-2.5 text-[16px] text-light-text-muted line-clamp-3 leading-relaxed">
                    {refundPolicy || "Every piece is handmade to order after confirmation."}
                  </p>
                </div>
                <Link
                  to="/refund-policy"
                  className="mt-4 inline-flex items-center min-h-11 text-sm font-bold text-cherry dark:text-[#f27a8b] hover:underline"
                >
                  Read order policy <FiArrowRight size={14} className="ml-1" />
                </Link>
              </div>

              <div className="bg-cream dark:bg-dark-surface border-2 border-dashed border-cherry/33 dark:border-[#f27a8b]/35 rounded-[26px] p-[28px] flex flex-col justify-between">
                <div>
                  <h3 className="text-[22px] font-serif font-bold text-light-text-main">
                    Shipping
                  </h3>
                  <p className="mt-2.5 text-[16px] text-light-text-muted line-clamp-3 leading-relaxed">
                    {shippingPolicy || "Delivered across India via Tirupati Courier."}
                  </p>
                </div>
                <Link
                  to="/shipping-policy"
                  className="mt-4 inline-flex items-center min-h-11 text-sm font-bold text-cherry dark:text-[#f27a8b] hover:underline"
                >
                  Shipping details <FiArrowRight size={14} className="ml-1" />
                </Link>
              </div>

              <div className="bg-cream dark:bg-dark-surface border-2 border-dashed border-cherry/33 dark:border-[#f27a8b]/35 rounded-[26px] p-[28px] flex flex-col justify-between">
                <div>
                  <h3 className="text-[22px] font-serif font-bold text-light-text-main">
                    Contact
                  </h3>
                  <p className="mt-2.5 text-[16px] text-light-text-muted line-clamp-3 leading-relaxed">
                    {contactSummary
                      ? `Reach us at ${contactSummary} for sizing, colours, or order updates.`
                      : "Send us a message anytime via our Contact page."}
                  </p>
                </div>
                <Link
                  to="/contact"
                  className="mt-4 inline-flex items-center min-h-11 text-sm font-bold text-cherry dark:text-[#f27a8b] hover:underline"
                >
                  Get in touch <FiArrowRight size={14} className="ml-1" />
                </Link>
              </div>
            </div>

            {/* Up to 5 FAQ <details> accordions */}
            <div className="max-w-3xl mx-auto">
              {faqs.slice(0, 5).map((faq, idx) => (
                <details
                  key={idx}
                  className="group border-b-2 border-dashed border-cherry/30 dark:border-[#f27a8b]/30 py-4"
                >
                  <summary className="list-none cursor-pointer flex items-center justify-between gap-4 min-h-11 font-serif font-semibold text-[20px] text-light-text-main select-none">
                    <span>{faq.question}</span>
                    <span
                      aria-hidden="true"
                      className="shrink-0 w-8 h-8 flex items-center justify-center font-sans text-2xl font-normal text-cherry dark:text-[#f27a8b] transition-transform duration-200 group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-3 pr-8 text-[17px] text-light-text-muted leading-relaxed">
                    {faq.answer}
                  </p>
                </details>
              ))}
              <div className="mt-8 text-center">
                <Link
                  to="/faq"
                  className="inline-flex items-center gap-2 min-h-11 text-sm font-bold text-cherry dark:text-[#f27a8b] hover:underline"
                >
                  View all questions <FiArrowRight size={14} />
                </Link>
              </div>
            </div>
          </motion.div>
        </section>
      )}

      {/* G. INSTAGRAM GALLERY (only when images exist in Settings) */}
      {instagramGallery.length > 0 && (
        <section className="site-section w-full bg-bg-warm dark:bg-dark-bg">
          <motion.div {...fadeUpInView} className="site-container">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="font-serif font-bold text-light-text-main">
                From our <span className="it">hands</span>
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {instagramGallery.map((src, idx) => (
                <div
                  key={idx}
                  className="group relative aspect-square rounded-[20px] overflow-hidden bg-oat knit stitch-photo-frame"
                >
                  <img
                    src={src}
                    alt=""
                    width={400}
                    height={400}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-walnut/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-ivory">
                    <FiInstagram size={20} />
                  </div>
                </div>
              ))}
            </div>

            {instagramUrl && (
              <div className="mt-6 text-center">
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center min-h-11 text-sm font-bold text-cherry dark:text-[#f27a8b] hover:underline"
                >
                  Follow @{instagramHandle}
                </a>
              </div>
            )}
          </motion.div>
        </section>
      )}
    </div>
  );
};

export default HomePage;
