import React, { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useProducts, useSettings } from "../hooks";
import { usePageTitle } from "../hooks/usePageTitle";
import {
  Button,
  EmptyState,
  PageBanner,
  CategoryTile,
  StitchDivider,
  CategoryGridSkeleton,
} from "../components";
import { fadeUpInView } from "../animations";

const TILE_TONES = ["bg-blush", "bg-sage-soft", "bg-lavender", "bg-sand"];

export const CategoriesPage = () => {
  usePageTitle("Categories");
  const { products, categories, loading } = useProducts();
  const { settings } = useSettings();

  const highlights = settings?.highlights || [];
  const tagline = settings?.tagline || "";

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const categoryCounts = useMemo(() => {
    const counts = {};
    categories.forEach((cat) => {
      counts[cat.id] = products.filter(
        (p) => p.categorySlug === cat.slug || p.category === cat.name,
      ).length;
    });
    return counts;
  }, [categories, products]);

  return (
    <div className="flex flex-col w-full bg-bg-warm dark:bg-dark-bg text-left">
      <div className="max-w-7xl mx-auto w-full px-6 md:px-10 pt-8 md:pt-12">
        <PageBanner
          breadcrumbs={[{ label: "Collections", path: "/categories" }]}
          eyebrow="Browse collections"
          title="Shop by"
          accent="category"
          subtitle={tagline}
        />
      </div>

      {/* CATEGORIES GRID */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-16 md:py-24 w-full">
        {loading ? (
          <CategoryGridSkeleton count={6} />
        ) : categories.length === 0 ? (
          <EmptyState
            title="Collections coming soon"
            description="No categories added yet. Browse all products or submit a custom request."
            action={
              <Link to="/custom-order" className="inline-block">
                <Button variant="primary">Request a custom piece</Button>
              </Link>
            }
          />
        ) : (
          <motion.div
            {...fadeUpInView}
            className="flex flex-wrap justify-center gap-6 md:gap-8"
          >
            {categories.map((cat) => (
              <CategoryTile
                key={cat.id}
                category={cat}
                count={categoryCounts[cat.id]}
                className="w-[calc(50%-0.75rem)] md:w-[calc(33.333%-1.334rem)] lg:w-[calc(25%-1.5rem)]"
              />
            ))}
          </motion.div>
        )}
      </section>

      {highlights.length > 0 && (
        <>
          <StitchDivider />
          <section className="bg-bg-soft dark:bg-dark-surface/60 py-16 md:py-20 w-full">
            <motion.div
              {...fadeUpInView}
              className="max-w-7xl mx-auto px-6 md:px-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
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
                  <div>
                    <h3 className="font-sans font-bold text-sm text-light-text-main">
                      {item.title}
                    </h3>
                    {item.desc && (
                      <p className="text-xs sm:text-sm text-light-text-muted mt-0.5">
                        {item.desc}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </motion.div>
          </section>
        </>
      )}

      {/* CUSTOM ORDER BANNER */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-16 md:py-20 w-full">
        <motion.div
          {...fadeUpInView}
          className="relative rounded-[2.5rem] border-2 border-dashed border-light-border dark:border-dark-border overflow-hidden bg-bg-soft/60 dark:bg-dark-surface p-8 md:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none -top-12 right-10 absolute w-48 h-48 rounded-full bg-blush/50 dark:bg-primary/10 blur-2xl"
          />
          <div className="relative z-10 max-w-xl space-y-2">
            <span className="text-xs uppercase tracking-[0.16em] font-bold text-highlight block">
              Made to order
            </span>
            <h2 className="text-2xl md:text-4xl font-serif font-normal text-light-text-main leading-snug">
              Looking for custom <em className="italic text-primary font-normal">colours</em> or sizing?
            </h2>
          </div>
          <Link to="/custom-order" className="relative z-10 inline-block shrink-0">
            <Button variant="primary" size="lg">
              Start custom order
            </Button>
          </Link>
        </motion.div>
      </section>
    </div>
  );
};

export default CategoriesPage;
