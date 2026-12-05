import React, { useState, useMemo, useEffect } from "react";
import { usePageTitle } from "../hooks/usePageTitle";
import { useParams, Link } from "react-router-dom";
import { useProducts, useNotification, useCart, useWishlist } from "../hooks";
import { Badge, Button, ProductCard } from "../components";
import { FiHeart, FiSearch, FiShoppingCart, FiSliders, FiX, FiCheck } from "react-icons/fi";
import { formatPrice } from "../utils/formatters";
import { cn } from "../utils/cn";

export const CategoryPage = () => {
  usePageTitle("Category");
  const { id } = useParams();
  const { products, categories, getCategoryById } = useProducts();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { showSuccess } = useNotification();

  const category = categories.find((c) => c.slug === id || c.id === id);

  // Filter States
  const [selectedCategorySlug, setSelectedCategorySlug] = useState(id);
  const [priceRange, setPriceRange] = useState(120);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedAvailability, setSelectedAvailability] = useState([]);
  const [selectedRatings, setSelectedRatings] = useState([]);
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    window.scrollTo(0, 0);
    setSelectedCategorySlug(id);
  }, [id]);

  const categoryProducts = useMemo(() => {
    if (!category) return [];
    return products.filter((p) => p.categorySlug === category.slug || p.category === category.name);
  }, [products, category]);

  // Filter Products
  const filteredProducts = useMemo(() => {
    return categoryProducts.filter((p) => {
      const matchesPrice = p.price <= priceRange;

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
    if (sortBy === "best-selling") return arr.sort((a, b) => b.rating - a.rating);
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

  if (!category) {
    return (
      <div className="w-full max-w-7xl mx-auto px-6 py-20 text-center">
        <p className="text-sm text-light-text-muted italic">Category not found.</p>
        <Link
          to="/categories"
          className="mt-4 inline-block text-xs font-bold uppercase text-primary"
        >
          Back to Categories
        </Link>
      </div>
    );
  }

  // Handler for cart addition
  const handleAddToCart = async (e, product) => {
    e.preventDefault();
    e.stopPropagation();
    const ok = await addToCart(product, 1);
    if (ok) showSuccess(`Added "${product.name}" to cart.`);
  };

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
    <div className="w-full max-w-7xl mx-auto px-6 md:px-12 py-10 text-left bg-bg-warm/15">
      {/* Breadcrumbs */}
      <div className="text-xs font-semibold text-light-text-muted flex items-center gap-1.5 mb-8">
        <Link to="/" className="min-h-11 inline-flex items-center hover:text-primary transition-colors">
          Home
        </Link>
        <span>&gt;</span>
        <Link to="/categories" className="min-h-11 inline-flex items-center hover:text-primary transition-colors">
          Collections
        </Link>
        <span>&gt;</span>
        <span className="text-light-text-main font-bold">{category.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: FILTERS PANEL */}
        <div className="lg:col-span-3 space-y-6">
          <div className="p-6 border border-light-border bg-bg-soft/40 rounded-3xl dark:bg-dark-surface dark:border-dark-border shadow-xs">
            <h3 className="font-serif font-semibold text-base text-light-text-main border-b pb-3.5 flex items-center justify-between dark:border-dark-border">
              Filter By <FiSliders size={14} className="text-light-text-muted/60" />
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
              onClick={handleClearAll}
              className="w-full min-h-11 py-2.5 mt-4 text-xs font-bold uppercase tracking-wider border border-primary/30 text-primary hover:bg-blush/40 rounded-xl cursor-pointer bg-bg-warm dark:bg-dark-bg transition-all"
            >
              Clear All Filters
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: LANDSCAPE HEADER & PRODUCTS GRID */}
        <div className="lg:col-span-9 space-y-8">
          {/* Landscape Category Header */}
          <div className="relative rounded-[2.5rem] overflow-hidden border border-light-border dark:border-dark-border bg-bg-soft/40 dark:bg-dark-surface shadow-xs flex flex-col md:flex-row items-stretch min-h-[14rem]">
            {/* Left text */}
            <div className="p-8 md:p-10 flex-1 flex flex-col justify-center text-left space-y-4">
              <h1 className="text-3xl font-serif font-semibold text-light-text-main flex items-center gap-1.5 leading-none">
                {category.name}
              </h1>
              <p className="text-sm text-light-text-muted leading-relaxed font-normal">
                {category.description || "Handmade pieces crafted in small batches with soft yarn."}
              </p>

              {/* Badges row */}
              <div className="flex flex-wrap gap-2.5 pt-3">
                <span className="bg-bg-soft dark:bg-dark-bg text-primary border border-primary/20 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider">
                  100% Handmade
                </span>
                <span className="bg-sage-soft dark:bg-dark-bg text-highlight dark:text-sage-soft border border-highlight/20 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider">
                  Soft Cotton Yarn
                </span>
              </div>
            </div>

            {/* Right background crop image */}
            <div className="w-full md:w-2/5 min-h-[12rem] md:min-h-auto relative bg-blush knit dark:bg-dark-surface-hover border-t md:border-t-0 md:border-l border-light-border dark:border-dark-border">
              {category.image ? (
                <img
                  src={category.image}
                  alt={category.name}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 grid place-items-center font-serif text-4xl text-ink/60">
                  {category.name.slice(0, 1).toUpperCase()}
                </div>
              )}
              <span className="absolute bottom-4 right-4 bg-primary text-[#fbf6ee] text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-sm">
                {categoryProducts.length} Products
              </span>
            </div>
          </div>

          {/* Filtering Summary control line */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-border pb-4 dark:border-dark-border">
            <span className="text-xs text-light-text-muted font-bold uppercase tracking-wider">
              Showing 1–{sortedProducts.length} of {categoryProducts.length} products
            </span>

            <div className="flex items-center gap-3">
              <span className="text-xs text-light-text-muted font-bold uppercase tracking-wider">
                Sort by:
              </span>
              <select
                aria-label="Sort category products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="min-h-11 text-xs bg-bg-warm text-light-text-main dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-full py-2 px-4 focus:outline-none"
              >
                <option value="newest">Newest First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="best-selling">Rating: High to Low</option>
              </select>
            </div>
          </div>

          {/* Products Grid Table */}
          {sortedProducts.length === 0 ? (
            <div className="p-12 text-center border border-light-border bg-bg-soft/40 dark:bg-dark-surface rounded-3xl shadow-xs">
              <p className="text-sm text-light-text-muted italic">
                No items matching these filters.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {sortedProducts.map((p) => {
                const liked = isInWishlist(p.id);

                return (
                  <div
                    key={p.id}
                    onClick={() => navigate(`/product/${p.id}`)}
                    className="group border border-light-border dark:border-dark-border rounded-[2rem] overflow-hidden bg-bg-soft/40 dark:bg-dark-surface hover:shadow-sm transition-all flex flex-col text-left cursor-pointer"
                  >
                    {/* Thumbnail */}
                    <div className="relative aspect-square w-full overflow-hidden bg-blush knit dark:bg-dark-surface-hover border-b border-light-border/40 dark:border-dark-border">
                      {p.image || p.images?.[0] ? (
                        <img
                          src={p.image || p.images?.[0]}
                          alt={p.name}
                          className="w-full h-full object-cover transition-transform group-hover:scale-103 duration-300"
                        />
                      ) : (
                        <div className="w-full h-full grid place-items-center font-serif text-4xl text-ink/60">
                          {(p.name || "M").slice(0, 1).toUpperCase()}
                        </div>
                      )}

                      {/* Wishlist triggers */}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleWishlist(p);
                        }}
                        aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
                        className="absolute top-2.5 right-2.5 min-w-11 min-h-11 inline-flex items-center justify-center bg-bg-warm/95 dark:bg-dark-bg/90 rounded-full shadow-xs hover:scale-105 transition-transform cursor-pointer border border-light-border text-primary"
                      >
                        <FiHeart className={cn("w-4 h-4", liked && "fill-current")} />
                      </button>

                      {p.isFeatured && (
                        <span className="absolute top-3.5 left-3.5 bg-primary text-[#fbf6ee] text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm">
                          Bestseller
                        </span>
                      )}
                    </div>

                    {/* Card Content details */}
                    <div className="p-4 space-y-1.5 flex-1 flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] text-primary uppercase font-bold tracking-widest">
                          {category.name}
                        </span>
                        <h4 className="font-serif font-semibold text-sm text-light-text-main group-hover:text-primary transition-colors line-clamp-1 mt-0.5">
                          {p.name}
                        </h4>

                        {/* Rating stars */}
                        <div className="flex items-center gap-1 text-xs font-bold text-primary mt-1">
                          <span className="text-xs">★</span>
                          <span>{p.rating || "4.8"}</span>
                          <span className="text-[11px] text-light-text-muted font-normal">
                            ({p.reviewCount || 0} reviews)
                          </span>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-light-border/40 dark:border-dark-border flex items-center justify-between">
                        <span className="text-base font-serif font-semibold text-light-text-main">
                          {formatPrice(p.price)}
                        </span>

                        <button
                          onClick={(e) => handleAddToCart(e, p)}
                          aria-label={`Add ${p.name} to cart`}
                          className="min-w-11 min-h-11 inline-flex items-center justify-center bg-primary hover:bg-primary-hover text-[#fbf6ee] rounded-full shadow-xs hover:scale-105 transition-transform cursor-pointer"
                        >
                          <FiShoppingCart size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CategoryPage;
