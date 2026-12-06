import React, { useState, useEffect, useMemo } from "react";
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

const TILE_TONES = ["bg-blush", "bg-sage-soft", "bg-lavender", "bg-sand"];

const SectionHeading = ({ eyebrow, title, accent, intro, to, linkLabel }) => (
  <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
    <div className="max-w-xl">
      {eyebrow && (
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-highlight mb-2">
          {eyebrow}
        </p>
      )}
      <h2 className="text-3xl md:text-4xl font-serif font-normal text-light-text-main leading-tight">
        {title}
        {accent && (
          <>
            {" "}
            <em className="italic text-primary font-normal">{accent}</em>
          </>
        )}
      </h2>
      {intro && <p className="mt-2 text-sm md:text-base text-light-text-muted">{intro}</p>}
    </div>
    {to && (
      <Link
        to={to}
        className="inline-flex items-center gap-1.5 min-h-11 px-1 text-sm font-bold text-primary hover:text-primary-hover transition-colors"
      >
        {linkLabel} <FiArrowRight size={14} />
      </Link>
    )}
  </div>
);

export const HomePage = () => {
  const { products, categories, loading } = useProducts();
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
  const showcase = (featured.length ? featured : flaggedNew.length ? flaggedNew : products).slice(
    0,
    4,
  );
  const heroHighlight = highlights[0] || null;

  const slide = heroSlides[currentSlide];
  const heroTitle = slide?.title || storeName;
  const heroDesc = slide?.desc || tagline;

  return (
    <div className="flex flex-col w-full overflow-x-clip bg-bg-warm dark:bg-dark-bg">
      {/* HERO */}
      <section className="relative w-full pt-8 pb-16 md:pt-12 md:pb-24 overflow-hidden">
        {/* Decorative background blobs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 right-[8%] w-72 h-72 rounded-full bg-blush/55 dark:bg-primary/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -left-16 w-64 h-64 rounded-full bg-sage-soft/55 dark:bg-highlight/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-4 right-1/3 w-56 h-56 rounded-full bg-lavender/45 dark:bg-lavender/5 blur-3xl"
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-6 md:px-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center"
            >
              <div className="order-2 lg:order-1">
                {slide?.tag && (
                  <span className="inline-block rounded-full bg-lavender text-ink px-4 py-1.5 text-xs font-bold uppercase tracking-[0.12em] mb-5">
                    {slide.tag}
                  </span>
                )}
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-normal leading-[1.06] tracking-tight text-light-text-main">
                  {heroTitle}
                  {slide?.scriptTitle && (
                    <em className="block italic text-primary font-normal mt-1">
                      {slide.scriptTitle}
                    </em>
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
                    className="inline-flex items-center justify-center min-h-12 rounded-full bg-primary hover:bg-primary-hover text-[#fbf6ee] font-bold text-sm px-8 transition-all active:scale-[0.98]"
                  >
                    {slide?.primaryBtn || "Shop now"}
                  </Link>
                  <Link
                    to={slide?.secondaryLink || "/custom-order"}
                    className="inline-flex items-center justify-center min-h-12 rounded-full border-[1.5px] border-light-text-main text-light-text-main hover:bg-light-text-main hover:text-bg-warm font-bold text-sm px-8 transition-all active:scale-[0.98]"
                  >
                    {slide?.secondaryBtn || "Request a custom piece"}
                  </Link>
                </div>
              </div>

              <div className="order-1 lg:order-2 flex justify-center">
                <div className="relative w-full max-w-md lg:max-w-[460px] aspect-[4/5]">
                  {/* Soft blush circle behind hero arch */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-5 -right-5 w-44 h-44 rounded-full bg-blush/85 dark:bg-primary/20"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-5 -left-5 w-36 h-36 rounded-full bg-sage-soft/80 dark:bg-highlight/20"
                  />

                  <div className="relative z-10 w-full h-full rounded-t-[999px] rounded-b-3xl overflow-hidden bg-blush knit shadow-sm">
                    {slide?.image ? (
                      <img
                        src={slide.image}
                        alt={slide.title || storeName}
                        width={1000}
                        height={1250}
                        className="w-full h-full object-cover object-center"
                      />
                    ) : (
                      <div className="w-full h-full grid place-items-center text-5xl font-serif text-ink/70 dark:text-blush">
                        {storeName.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                  </div>

                  {/* Floating highlight card from Settings */}
                  {heroHighlight && (
                    <div className="relative sm:absolute z-20 -mt-6 mx-3 sm:mt-0 sm:mx-0 sm:-bottom-4 sm:-left-6 max-w-xs rounded-2xl border-2 border-dashed border-light-border dark:border-dark-border bg-bg-warm/95 dark:bg-dark-surface/95 backdrop-blur-md px-4 py-3 shadow-md flex items-center gap-3">
                      <span
                        className="w-10 h-10 shrink-0 rounded-full bg-blush text-ink flex items-center justify-center text-lg"
                        aria-hidden="true"
                      >
                        {heroHighlight.icon}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-light-text-main truncate">
                          {heroHighlight.title}
                        </p>
                        {heroHighlight.desc && (
                          <p className="text-xs text-light-text-muted line-clamp-1">
                            {heroHighlight.desc}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {heroSlides.length > 1 && (
            <div className="flex gap-2 mt-10">
              {heroSlides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  className="min-w-11 min-h-11 inline-flex items-center justify-center cursor-pointer"
                  aria-label={`Go to slide ${idx + 1}`}
                >
                  <span
                    className={`h-2.5 rounded-full transition-all duration-300 block ${
                      currentSlide === idx ? "bg-primary w-7" : "bg-primary/35 w-2.5"
                    }`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* HIGHLIGHTS */}
      {highlights.length > 0 && (
        <section className="bg-bg-soft dark:bg-dark-surface/70 border-y border-light-border/60 dark:border-dark-border">
          <motion.div
            {...fadeUpInView}
            className="max-w-7xl mx-auto px-6 md:px-10 py-14 md:py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {highlights.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center gap-4 rounded-3xl border-2 border-dashed border-light-border dark:border-dark-border bg-bg-warm/90 dark:bg-dark-bg/80 p-5"
              >
                <span
                  className={`w-11 h-11 shrink-0 rounded-full flex items-center justify-center text-lg text-ink ${TILE_TONES[idx % TILE_TONES.length]}`}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <div className="min-w-0">
                  <h3 className="font-sans font-bold text-sm text-light-text-main">{item.title}</h3>
                  {item.desc && <p className="text-xs sm:text-sm text-light-text-muted mt-0.5">{item.desc}</p>}
                </div>
              </div>
            ))}
          </motion.div>
        </section>
      )}

      {/* CATEGORIES (ArchImage + 2/3/4 centred grid) */}
      {(loading || categories.length > 0) && (
        <section className="w-full py-16 md:py-24 bg-bg-warm dark:bg-dark-bg">
          <motion.div {...fadeUpInView} className="max-w-7xl mx-auto w-full px-6 md:px-10">
            <SectionHeading
              eyebrow="Collections"
              title="Shop by"
              accent="category"
              to="/categories"
              linkLabel="All categories"
            />

            {loading ? (
              <CategoryGridSkeleton count={4} />
            ) : (
              <div className="flex flex-wrap justify-center gap-6 md:gap-8">
                {categories.map((cat) => (
                  <CategoryTile
                    key={cat.id}
                    category={cat}
                    count={categoryCounts[cat.id]}
                    className="w-[calc(50%-0.75rem)] md:w-[calc(33.333%-1.334rem)] lg:w-[calc(25%-1.5rem)]"
                  />
                ))}
              </div>
            )}
          </motion.div>
        </section>
      )}

      <StitchDivider />

      {/* PRODUCTS SHOWCASE */}
      {(loading || showcase.length > 0) && (
        <section className="w-full py-16 md:py-24 bg-bg-soft/65 dark:bg-dark-surface/40">
          <motion.div {...fadeUpInView} className="max-w-7xl mx-auto w-full px-6 md:px-10">
            <SectionHeading
              eyebrow={featured.length ? "Hand-picked" : "Just made"}
              title={featured.length ? "Customer" : "Fresh off the"}
              accent={featured.length ? "favourites" : "hook"}
              to="/shop"
              linkLabel="Shop all"
            />
            {loading ? (
              <ProductGridSkeleton count={4} />
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {showcase.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </motion.div>
        </section>
      )}

      {/* STORY (only when About text is set in Settings) */}
      {story && (
        <section className="w-full py-16 md:py-24 bg-bg-warm dark:bg-dark-bg">
          <motion.div {...fadeUpInView} className="max-w-7xl mx-auto w-full px-6 md:px-10">
            <div className="relative overflow-hidden rounded-[2rem] md:rounded-[2.5rem] bg-sage-soft dark:bg-dark-surface border-2 border-dashed border-highlight/30 dark:border-dark-border p-8 md:p-14 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
              <div
                aria-hidden="true"
                className="pointer-events-none -top-12 -right-12 absolute w-48 h-48 rounded-full bg-blush/40 dark:bg-primary/10 blur-2xl"
              />
              <div className="relative z-10 flex justify-center">
                <div className="w-full max-w-sm aspect-square rounded-full overflow-hidden bg-bg-warm knit shadow-xs">
                  {settings?.aboutImage && (
                    <img
                      src={settings.aboutImage}
                      alt={`About ${storeName}`}
                      width={600}
                      height={600}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
              </div>
              <div className="relative z-10">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-highlight mb-2">
                  Meet the maker
                </p>
                <h2 className="text-3xl md:text-4xl font-serif font-normal text-light-text-main leading-tight">
                  Our <em className="italic text-primary font-normal">story</em>
                </h2>
                <p className="mt-5 text-base md:text-lg text-light-text-muted leading-relaxed line-clamp-6">
                  {story}
                </p>
                <Link
                  to="/about"
                  className="mt-7 inline-flex items-center min-h-12 rounded-full bg-primary hover:bg-primary-hover text-[#fbf6ee] font-bold text-sm px-8 transition-all active:scale-[0.98]"
                >
                  Read more
                </Link>
              </div>
            </div>
          </motion.div>
        </section>
      )}

      {/* CUSTOM ORDER */}
      <section className="w-full py-16 md:py-24 bg-bg-soft/65 dark:bg-dark-surface/40">
        <motion.div {...fadeUpInView} className="max-w-7xl mx-auto w-full px-6 md:px-10">
          <div className="relative overflow-hidden rounded-[2rem] md:rounded-[2.5rem] bg-lavender border-2 border-dashed border-ink/20 p-8 md:p-14 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div
              aria-hidden="true"
              className="pointer-events-none -top-10 -right-10 absolute w-48 h-48 rounded-full bg-blush/50 blur-2xl"
            />
            <div className="relative z-10 max-w-xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink/75 mb-2">
                Custom requests
              </p>
              <h2 className="text-3xl md:text-4xl font-serif font-normal text-ink leading-tight">
                Custom order
              </h2>
              <p className="mt-3 text-base md:text-lg text-ink/80">
                Share your colours, size or idea through our Custom Order form.
              </p>
            </div>
            <Link
              to="/custom-order"
              className="relative z-10 shrink-0 inline-flex items-center justify-center min-h-12 rounded-full bg-ink hover:bg-ink/90 text-[#fbf6ee] font-bold text-sm px-8 transition-all active:scale-[0.98]"
            >
              Start a custom order
            </Link>
          </div>
        </motion.div>
      </section>

      {/* INSTAGRAM */}
      {instagramGallery.length > 0 && (
        <section className="w-full py-16 md:py-24 bg-bg-warm dark:bg-dark-bg">
          <motion.div {...fadeUpInView} className="max-w-7xl mx-auto w-full px-6 md:px-10">
            <SectionHeading eyebrow="Behind the scenes" title="From our" accent="hands" />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
              {instagramGallery.map((src, idx) => (
                <div
                  key={idx}
                  className="group relative aspect-square rounded-3xl overflow-hidden bg-bg-soft knit"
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
                  <div className="absolute inset-0 bg-ink/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-[#fbf6ee]">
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
          </motion.div>
        </section>
      )}
    </div>
  );
};

export default HomePage;
