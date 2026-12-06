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

const TILE_TONES = ["bg-blush", "bg-oat", "bg-blush-soft", "bg-cream"];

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
      <div className="site-container pt-8 md:pt-12">
        <PageBanner
          align="center"
          breadcrumbs={[{ label: "Collections", path: "/categories" }]}
          eyebrow="Browse collections"
          title="Shop by"
          accent="category"
          subtitle={tagline}
        />
      </div>

      {/* CATEGORIES GRID */}
      <section className="site-container py-16 md:py-24">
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
            className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
          >
            {categories.map((cat) => (
              <CategoryTile
                key={cat.id}
                category={cat}
                count={categoryCounts[cat.id]}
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
              className="site-container grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
            >
              {highlights.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-4 rounded-[26px] border-2 border-dashed border-cherry/33 dark:border-dark-border bg-cream dark:bg-dark-bg/80 p-5"
                >
                  <span
                    className={`w-11 h-11 shrink-0 rounded-full flex items-center justify-center text-lg text-walnut ${TILE_TONES[idx % TILE_TONES.length]}`}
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
      <section className="w-full bg-walnut text-ivory py-16 md:py-20 mt-8">
        <motion.div
          {...fadeUpInView}
          className="site-container flex flex-col md:flex-row md:items-center justify-between gap-6"
        >
          <div className="max-w-xl space-y-2">
            <span className="text-xs uppercase tracking-[0.16em] font-bold text-blush block">
              Made to order
            </span>
            <h2 className="font-serif font-bold text-ivory leading-snug">
              Looking for custom <span className="it !text-blush">colours</span> or sizing?
            </h2>
          </div>
          <Link to="/custom-order" className="inline-block shrink-0">
            <Button variant="soft" size="lg">
              Start a custom order
            </Button>
          </Link>
        </motion.div>
      </section>
    </div>
  );
};

export default CategoriesPage;
