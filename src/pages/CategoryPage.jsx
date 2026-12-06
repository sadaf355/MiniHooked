import React, { useState, useMemo, useEffect } from "react";
import { usePageTitle } from "../hooks/usePageTitle";
import { useParams, Link } from "react-router-dom";
import { useProducts } from "../hooks";
import {
  Button,
  ProductCard,
  PageBanner,
  EmptyState,
  ProductGridSkeleton,
} from "../components";
import { FiSliders } from "react-icons/fi";
import { cn } from "../utils/cn";

export const CategoryPage = () => {
  usePageTitle("Category");
  const { id } = useParams();
  const { products, categories, loading } = useProducts();

  const category = categories.find((c) => c.slug === id || c.id === id);

  // Filter States
  const [priceRange, setPriceRange] = useState(120);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedAvailability, setSelectedAvailability] = useState([]);
  const [selectedRatings, setSelectedRatings] = useState([]);
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  const categoryProducts = useMemo(() => {
    if (!category) return [];
    return products.filter((p) => p.categorySlug === category.slug || p.category === category.name);
  }, [products, category]);

  // Filter Products
  const filteredProducts = useMemo(() => {
    const maxInr = priceRange * 25;
    return categoryProducts.filter((p) => {
      const matchesPrice = p.price <= maxInr;

      const matchesSize =
        selectedSizes.length === 0 ||
        selectedSizes.some((sz) =>
          p.sizes?.some((s) => s.toLowerCase().includes(sz.toLowerCase())),
        );

      const matchesAvailability =
        selectedAvailability.length === 0 ||
        (selectedAvailability.includes("instock") && p.inStock) ||
        (selectedAvailability.includes("custom") && !p.inStock);

      const matchesRating =
        selectedRatings.length === 0 || selectedRatings.some((r) => p.rating >= r);

      return matchesPrice && matchesSize && matchesAvailability && matchesRating;
    });
  }, [categoryProducts, priceRange, selectedSizes, selectedAvailability, selectedRatings]);

  // Sort Products
  const sortedProducts = useMemo(() => {
    const arr = [...filteredProducts];
    if (sortBy === "price-low") return arr.sort((a, b) => a.price - b.price);
    if (sortBy === "price-high") return arr.sort((a, b) => b.price - a.price);
    if (sortBy === "best-selling") return arr.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    return arr.sort((a, b) => b.id.localeCompare(a.id)); // default newest
  }, [filteredProducts, sortBy]);

  // Category list count statistics
  const categoryCounts = useMemo(() => {
    const counts = {};
    categories.forEach((cat) => {
      counts[cat.slug] = products.filter(
        (p) => p.categorySlug === cat.slug || p.category === cat.name,
      ).length;
    });
    return counts;
  }, [categories, products]);

  if (loading && !category) {
    return (
      <div className="site-container py-10 space-y-8">
        <div className="h-44 rounded-[26px] bg-cream dark:bg-dark-surface animate-pulse" />
        <ProductGridSkeleton count={6} colsClass="grid-cols-2 md:grid-cols-3" />
      </div>
    );
  }

  if (!category) {
    return (
      <div className="site-container py-20 text-center">
        <EmptyState
          title="Category not found"
          description="We could not find this collection."
          action={
            <Link to="/categories" className="inline-block">
              <Button variant="primary">Back to collections</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const handleSizeToggle = (sz) => {
    setSelectedSizes((prev) => (prev.includes(sz) ? prev.filter((s) => s !== sz) : [...prev, sz]));
  };

  const handleAvailabilityToggle = (av) => {
    setSelectedAvailability((prev) =>
      prev.includes(av) ? prev.filter((a) => a !== av) : [...prev, av],
    );
  };

  const handleRatingToggle = (rt) => {
    setSelectedRatings((prev) =>
      prev.includes(rt) ? prev.filter((r) => r !== rt) : [...prev, rt],
    );
  };

  const handleClearAll = () => {
    setPriceRange(120);
    setSelectedSizes([]);
    setSelectedAvailability([]);
    setSelectedRatings([]);
  };

  return (
    <div className="site-container py-8 md:py-12 text-left space-y-8">
      <PageBanner
        align="center"
        breadcrumbs={[
          { label: "Collections", path: "/categories" },
          { label: category.name, path: `/category/${category.slug}` },
        ]}
        eyebrow={`${categoryProducts.length} ${categoryProducts.length === 1 ? "piece" : "pieces"}`}
        title={category.name}
        subtitle={category.description || ""}
        categoryImage={category.image || undefined}
        categoryName={category.image ? category.name : undefined}
      />

      {/* Category Pill Switcher */}
      {categories.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2.5">
          <Link
            to="/shop"
            className="min-h-11 inline-flex items-center px-[22px] py-2 rounded-full font-bold text-[15px] border-2 border-dashed border-walnut dark:border-dark-border text-light-text-main hover:border-cherry transition-colors"
          >
            All
          </Link>
          {categories.map((c) => {
            const active = c.id === category.id;
            return (
              <Link
                key={c.id}
                to={`/category/${c.slug}`}
                className={cn(
                  "min-h-11 inline-flex items-center px-[22px] py-2 rounded-full font-bold text-[15px] border-2 transition-colors",
                  active
                    ? "bg-cherry text-ivory border-cherry"
                    : "border-dashed border-walnut dark:border-dark-border text-light-text-main hover:border-cherry",
                )}
              >
                {c.name}
              </Link>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: FILTERS PANEL */}
        <div className="lg:col-span-3 space-y-6">
          <div className="p-6 border-2 border-dashed border-cherry/33 dark:border-dark-border bg-cream rounded-[26px] dark:bg-dark-surface shadow-xs">
            <h3 className="font-serif font-bold text-lg text-light-text-main border-b-2 border-dashed border-cherry/20 pb-3.5 flex items-center justify-between dark:border-dark-border">
              Filter By <FiSliders size={15} className="text-cherry dark:text-[#f27a8b]" />
            </h3>

            {/* Categories Tree */}
            <div className="py-4 border-b dark:border-dark-border text-xs text-left">
              <strong className="block text-[10px] uppercase tracking-wider text-light-text-main mb-3">
                Categories
              </strong>
              <div className="space-y-0.5">
                <Link
                  to="/shop"
                  className="min-h-11 flex items-center justify-between hover:text-primary transition-colors"
                >
                  <span>All Collections</span>
                  <span className="font-mono text-[10px] text-light-text-muted">
                    ({products.length})
                  </span>
                </Link>
                {categories.map((c) => {
                  const countVal = categoryCounts[c.slug] || 0;
                  const active = c.id === category.id;
                  return (
                    <Link
                      key={c.id}
                      to={`/category/${c.slug}`}
                      className={cn(
                        "min-h-11 flex items-center justify-between hover:text-primary transition-colors",
                        active && "text-primary font-bold",
                      )}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={cn(
                            "w-1.5 h-1.5 rounded-full",
                            active ? "bg-primary" : "bg-transparent",
                          )}
                        />
                        {c.name}
                      </span>
                      <span className="font-mono text-[10px] text-light-text-muted">
                        ({countVal})
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Price slider */}
            <div className="py-4 border-b dark:border-dark-border text-xs">
              <strong className="block text-[10px] uppercase tracking-wider text-light-text-main mb-3">
                Price Range
              </strong>
              <input
                type="range"
                min="0"
                max="120"
                value={priceRange}
                onChange={(e) => setPriceRange(parseInt(e.target.value))}
                aria-label="Maximum price"
                className="w-full min-h-11 accent-primary cursor-pointer mb-2"
              />
              <div className="flex justify-between font-mono text-[10px] text-light-text-muted">
                <span>₹0</span>
                <span>₹3,000+</span>
              </div>
              <div className="text-[11px] font-bold text-light-text-main mt-1.5">
                Max Price: ₹{priceRange * 25}
              </div>
            </div>

            {/* Sizes check options */}
            <div className="py-4 border-b dark:border-dark-border text-xs text-left">
              <strong className="block text-[10px] uppercase tracking-wider text-light-text-main mb-3">
                Size
              </strong>
              <div className="space-y-2 font-semibold text-light-text-muted">
                {[
                  { key: "small", label: 'Sunny (0-6")' },
                  { key: "medium", label: 'Medium (6-12")' },
                  { key: "large", label: 'Large (12"+)' },
                ].map((sz) => {
                  const checked = selectedSizes.includes(sz.key);
                  return (
                    <label
                      key={sz.key}
                      className="flex items-center gap-2 cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleSizeToggle(sz.key)}
                        className="rounded border-light-border text-primary focus:ring-primary w-4 h-4 cursor-pointer"
                      />
                      <span>{sz.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Availability checks */}
            <div className="py-4 border-b dark:border-dark-border text-xs text-left">
              <strong className="block text-[10px] uppercase tracking-wider text-light-text-main mb-3">
                Availability
              </strong>
              <div className="space-y-2 font-semibold text-light-text-muted">
                {[
                  { key: "instock", label: "In Stock" },
                  { key: "custom", label: "Made to Order" },
                ].map((av) => {
                  const checked = selectedAvailability.includes(av.key);
                  return (
                    <label
                      key={av.key}
                      className="flex items-center gap-2 cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleAvailabilityToggle(av.key)}
                        className="rounded border-light-border text-primary focus:ring-primary w-4 h-4 cursor-pointer"
                      />
                      <span>{av.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Ratings checkbox */}
            <div className="py-4 border-b dark:border-dark-border text-xs text-left">
              <strong className="block text-[10px] uppercase tracking-wider text-light-text-main mb-3">
                Rating
              </strong>
              <div className="space-y-2 font-semibold text-light-text-muted">
                {[5, 4, 3, 2].map((rt) => {
                  const checked = selectedRatings.includes(rt);
                  return (
                    <label key={rt} className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleRatingToggle(rt)}
                        className="rounded border-light-border text-primary focus:ring-primary w-4 h-4 cursor-pointer"
                      />
                      <span className="flex items-center gap-1 font-mono text-xs">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span key={i} className={i < rt ? "text-primary" : "text-light-border"}>
                            ★
                          </span>
                        ))}
                        <span className="text-light-text-muted font-sans font-normal">& up</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Reset All */}
            <button
              type="button"
              onClick={handleClearAll}
              className="w-full min-h-11 py-2.5 mt-4 text-xs font-bold uppercase tracking-wider border-2 border-dashed border-cherry/50 text-cherry dark:text-[#f27a8b] hover:bg-blush-soft dark:hover:bg-dark-surface-hover rounded-full cursor-pointer bg-ivory dark:bg-dark-bg transition-colors"
            >
              Clear All Filters
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: CONTROLS & PRODUCTS GRID */}
        <div className="lg:col-span-9 space-y-8">
          {/* Filtering Summary control line */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-dashed border-cherry/20 pb-4 dark:border-dark-border">
            <span className="text-xs text-light-text-muted font-bold uppercase tracking-wider">
              Showing {sortedProducts.length} of {categoryProducts.length} pieces
            </span>

            <div className="flex items-center gap-3">
              <span className="text-xs text-light-text-muted font-bold uppercase tracking-wider">
                Sort by:
              </span>
              <select
                aria-label="Sort category products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="min-h-11 text-base md:text-sm font-semibold bg-white text-light-text-main dark:bg-dark-surface border-2 border-walnut/20 dark:border-dark-border rounded-full py-2 px-4 focus:border-cherry focus:outline-none"
              >
                <option value="newest">Newest First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="best-selling">Rating: High to Low</option>
              </select>
            </div>
          </div>

          {/* Products Grid (staggered like Home) */}
          {loading ? (
            <ProductGridSkeleton count={6} colsClass="grid-cols-2 md:grid-cols-3" />
          ) : sortedProducts.length === 0 ? (
            <EmptyState
              title="No matching pieces"
              description="Try clearing your filters to view everything in this collection."
              action={
                <Button variant="outline" onClick={handleClearAll}>
                  Clear all filters
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 min-[340px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-x-[14px] gap-y-[34px] md:gap-x-6 md:gap-y-10 items-start">
              {sortedProducts.map((p, idx) => (
                <div
                  key={p.id}
                  className={cn(
                    idx % 2 === 1 && "min-[340px]:mt-[26px] md:mt-0 lg:mt-[26px] xl:mt-0",
                    idx % 3 === 1 && "md:mt-[30px] lg:mt-0 xl:mt-[30px]",
                  )}
                >
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CategoryPage;
