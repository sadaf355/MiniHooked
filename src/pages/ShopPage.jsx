import React, { useState, useMemo, useEffect } from "react";
import { usePageTitle } from "../hooks/usePageTitle";
import { useLocation, useNavigate } from "react-router-dom";
import { useProducts, useCart, useNotification, useSettings } from "../hooks";
import {
  ProductCard,
  PageBanner,
  EmptyState,
  Button,
  ProductGridSkeleton,
} from "../components";
import { FiSliders, FiX, FiSearch } from "react-icons/fi";
import { formatPrice } from "../utils/formatters";
import { cn } from "../utils/cn";

export const ShopPage = () => {
  usePageTitle("Shop");
  const { products, categories, loading } = useProducts();
  const { addToCart } = useCart();
  const { showSuccess } = useNotification();
  const { settings } = useSettings();
  const location = useLocation();
  const navigate = useNavigate();

  // Extract query from URL parameters if arriving from header search input
  const queryParams = new URLSearchParams(location.search);
  const initialSearch = queryParams.get("search") || "";

  // Search, sort, filters state
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [sortBy, setSortBy] = useState("relevance");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [maxPrice, setMaxPrice] = useState(3000);
  const [selectedAvailability, setSelectedAvailability] = useState([]);
  const [selectedRatings, setSelectedRatings] = useState([]);
  const [selectedMaterials, setSelectedMaterials] = useState([]);
  const [selectedColors, setSelectedColors] = useState([]);
  const [isGrid, setIsGrid] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const q = new URLSearchParams(location.search).get("search");
    if (q !== null) {
      setSearchQuery(q);
    }
  }, [location.search]);

  // Constants
  const colors = [
    { name: "Dusty Rose", hex: "#B9726D" },
    { name: "Blush Pink", hex: "#E29792" },
    { name: "Soft Pink", hex: "#F7CDC9" },
    { name: "Sage Green", hex: "#7E9F8E" },
    { name: "Warm White", hex: "#FCF6F5" },
    { name: "Cream", hex: "#FDF4E5" },
    { name: "Lavender", hex: "#D6C7E2" },
  ];

  const materials = ["Cotton Yarn", "Velvet Yarn", "Acrylic Yarn", "Organic Wool"];

  // Reset all filters
  const handleResetFilters = () => {
    setSelectedCategory("all");
    setMaxPrice(3000);
    setSelectedAvailability([]);
    setSelectedRatings([]);
    setSelectedMaterials([]);
    setSelectedColors([]);
    setSearchQuery("");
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

  const handleMaterialToggle = (mat) => {
    setSelectedMaterials((prev) =>
      prev.includes(mat) ? prev.filter((m) => m !== mat) : [...prev, mat],
    );
  };

  const handleColorToggle = (col) => {
    setSelectedColors((prev) =>
      prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col],
    );
  };

  const handleAddToCart = async (e, product) => {
    e.preventDefault();
    e.stopPropagation();
    const ok = await addToCart(product, 1);
    if (ok) showSuccess(`Added "${product.name}" to cart.`);
  };

  // Category list item counts
  const categoryCounts = useMemo(() => {
    const counts = {};
    categories.forEach((cat) => {
      counts[cat.slug] = products.filter(
        (p) => p.categorySlug === cat.slug || p.category === cat.name,
      ).length;
    });
    return counts;
  }, [categories, products]);

  // Filtering logic
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // 1. Search Query
      const matchesSearch =
        searchQuery.trim() === "" ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase());

      // 2. Category selection
      const matchesCat =
        selectedCategory === "all" ||
        p.categorySlug === selectedCategory ||
        p.category.toLowerCase() === selectedCategory.toLowerCase();

      // 3. Price
      const matchesPrice = p.price <= maxPrice;

      // 4. Availability
      const matchesAvailability =
        selectedAvailability.length === 0 ||
        (selectedAvailability.includes("instock") && p.inStock) ||
        (selectedAvailability.includes("outofstock") && !p.inStock);

      // 5. Ratings check
      const matchesRating =
        selectedRatings.length === 0 || selectedRatings.some((r) => p.rating >= r);

      // 6. Materials
      const matchesMaterial =
        selectedMaterials.length === 0 ||
        selectedMaterials.some(
          (m) =>
            p.material?.toLowerCase().includes(m.toLowerCase()) ||
            p.description?.toLowerCase().includes(m.toLowerCase()),
        );

      // 7. Colors
      const matchesColor =
        selectedColors.length === 0 ||
        selectedColors.some(
          (col) =>
            p.colors?.some((c) => c.toLowerCase().includes(col.toLowerCase())) ||
            p.description?.toLowerCase().includes(col.toLowerCase()) ||
            p.name?.toLowerCase().includes(col.toLowerCase()),
        );

      return (
        matchesSearch &&
        matchesCat &&
        matchesPrice &&
        matchesAvailability &&
        matchesRating &&
        matchesMaterial &&
        matchesColor
      );
    });
  }, [
    products,
    searchQuery,
    selectedCategory,
    maxPrice,
    selectedAvailability,
    selectedRatings,
    selectedMaterials,
    selectedColors,
  ]);

  // Sorting logic
  const sortedProducts = useMemo(() => {
    const arr = [...filteredProducts];
    if (sortBy === "price-low") return arr.sort((a, b) => a.price - b.price);
    if (sortBy === "price-high") return arr.sort((a, b) => b.price - a.price);
    if (sortBy === "best-selling") return arr.sort((a, b) => b.rating - a.rating);
    // newest / relevance: sort by id/relevance matches
    return arr.sort((a, b) => b.id.localeCompare(a.id));
  }, [filteredProducts, sortBy]);

  return (
    <div className="w-full max-w-7xl mx-auto px-6 md:px-10 py-8 md:py-12 text-left space-y-8">
      <PageBanner
        breadcrumbs={[{ label: "Shop", path: "/shop" }]}
        eyebrow={settings?.tagline || "Small batch crochet"}
        title={searchQuery ? "Search" : "Shop"}
        accent={searchQuery ? "results" : "all"}
        subtitle={
          searchQuery
            ? `Showing results for "${searchQuery}"`
            : `${products.length} handmade pieces across ${categories.length} collections.`
        }
      />

      {/* Main double-column workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: REFINE SIDEBAR FILTER */}
        <aside className="lg:col-span-3 space-y-6">
          <div className="p-6 border border-light-border bg-bg-soft/40 rounded-3xl dark:bg-dark-surface dark:border-dark-border shadow-xs space-y-5">
            <h3 className="font-serif font-semibold text-base text-light-text-main border-b pb-3 flex items-center justify-between dark:border-dark-border">
              Refine Your Search
            </h3>

            {/* Categories filter checkbox tree */}
            <div className="space-y-3">
              <strong className="block text-[10px] uppercase tracking-wider text-light-text-muted font-bold">
                Categories
              </strong>
              <div className="space-y-2 text-xs font-semibold text-light-text-muted">
                <label className="flex items-center justify-between cursor-pointer select-none">
                  <span className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="shopCategory"
                      checked={selectedCategory === "all"}
                      onChange={() => setSelectedCategory("all")}
                      className="text-primary focus:ring-primary w-4 h-4 cursor-pointer"
                    />
                    <span>All Categories</span>
                  </span>
                  <span className="font-mono text-[10px] font-normal text-light-text-muted">
                    ({products.length})
                  </span>
                </label>
                {categories.map((cat) => {
                  const countVal = categoryCounts[cat.slug] || 0;
                  return (
                    <label
                      key={cat.id}
                      className="flex items-center justify-between cursor-pointer select-none"
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="shopCategory"
                          checked={selectedCategory === cat.slug}
                          onChange={() => setSelectedCategory(cat.slug)}
                          className="text-primary focus:ring-primary w-4 h-4 cursor-pointer"
                        />
                        <span>{cat.name}</span>
                      </span>
                      <span className="font-mono text-[10px] font-normal text-light-text-muted">
                        ({countVal})
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Price slider */}
            <div className="border-t pt-4 dark:border-dark-border">
              <strong className="block text-[10px] uppercase tracking-wider text-light-text-muted font-bold mb-3">
                Price
              </strong>
              <input
                type="range"
                min="0"
                max="3000"
                step="50"
                value={maxPrice}
                onChange={(e) => setMaxPrice(parseInt(e.target.value))}
                aria-label="Maximum price"
                className="w-full min-h-11 accent-primary cursor-pointer mb-1.5"
              />
              <div className="flex justify-between font-mono text-[10px] text-light-text-muted">
                <span>₹0</span>
                <span>₹3000+</span>
              </div>
              <div className="text-[10px] font-bold text-light-text-main mt-1.5">
                Max Price: {formatPrice(maxPrice)}
              </div>
            </div>

            {/* Availability */}
            <div className="border-t pt-4 dark:border-dark-border space-y-3">
              <strong className="block text-[10px] uppercase tracking-wider text-light-text-muted font-bold">
                Availability
              </strong>
              <div className="space-y-2 text-xs font-semibold text-light-text-muted">
                {[
                  { key: "instock", label: "In Stock" },
                  { key: "outofstock", label: "Out of Stock" },
                ].map((av) => (
                  <label
                    key={av.key}
                    className="flex items-center gap-2 cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={selectedAvailability.includes(av.key)}
                      onChange={() => handleAvailabilityToggle(av.key)}
                      className="rounded border-light-border text-primary focus:ring-primary w-4 h-4 cursor-pointer"
                    />
                    <span>{av.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Ratings check */}
            <div className="border-t pt-4 dark:border-dark-border space-y-3">
              <strong className="block text-[10px] uppercase tracking-wider text-light-text-muted font-bold">
                Rating
              </strong>
              <div className="space-y-2 text-xs font-semibold text-light-text-muted">
                {[5, 4, 3, 2].map((rt) => (
                  <label key={rt} className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={selectedRatings.includes(rt)}
                      onChange={() => handleRatingToggle(rt)}
                      className="rounded border-light-border text-primary focus:ring-primary w-4 h-4 cursor-pointer"
                    />
                    <span className="flex items-center gap-1 font-mono text-[11px] text-primary">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <span key={i}>{i < rt ? "★" : "☆"}</span>
                      ))}
                      <span className="text-light-text-muted font-sans font-normal">& up</span>
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Material */}
            <div className="border-t pt-4 dark:border-dark-border space-y-3">
              <strong className="block text-[10px] uppercase tracking-wider text-light-text-muted font-bold">
                Material
              </strong>
              <div className="space-y-2 text-xs font-semibold text-light-text-muted">
                {materials.map((mat) => (
                  <label key={mat} className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={selectedMaterials.includes(mat)}
                      onChange={() => handleMaterialToggle(mat)}
                      className="rounded border-light-border text-primary focus:ring-primary w-4 h-4 cursor-pointer"
                    />
                    <span>{mat}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Colors dots */}
            <div className="border-t pt-4 dark:border-dark-border space-y-3">
              <strong className="block text-[10px] uppercase tracking-wider text-light-text-muted font-bold">
                Color
              </strong>
              <div className="flex flex-wrap gap-2.5">
                {colors.map((c) => {
                  const active = selectedColors.includes(c.name);
                  return (
                    <button
                      key={c.name}
                      onClick={() => handleColorToggle(c.name)}
                      className={cn(
                        "w-11 h-11 rounded-full border cursor-pointer hover:scale-105 transition-transform flex items-center justify-center relative",
                        active ? "border-primary scale-105 shadow-xs" : "border-light-border",
                      )}
                      style={{ backgroundColor: c.hex }}
                      title={c.name}
                      aria-label={`Filter by ${c.name}`}
                    >
                      {active && <span className="w-2 h-2 rounded-full bg-light-text-main" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              onClick={handleResetFilters}
              className="w-full min-h-11 py-2.5 mt-4 text-xs font-bold uppercase tracking-wider border border-primary/30 text-primary hover:bg-blush/40 rounded-xl cursor-pointer bg-bg-warm dark:bg-dark-bg transition-all"
            >
              Clear All Filters
            </button>
          </div>
        </aside>

        {/* RIGHT COLUMN: SEARCH INPUT & PRODUCTS GRID */}
        <div className="lg:col-span-9 space-y-6">
          {/* Top Search Input with clear check */}
          <div className="relative w-full">
            <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-light-text-muted pointer-events-none">
              <FiSearch size={16} />
            </span>
            <input
              type="text"
              placeholder="Search teddy bear, bouquet, bag..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-h-11 pl-11 pr-11 py-3 border border-light-border bg-bg-warm text-light-text-main placeholder:text-light-text-muted rounded-2xl dark:bg-dark-surface dark:border-dark-border focus:ring-1 focus:ring-primary focus:outline-none text-xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="min-w-11 min-h-11 absolute inset-y-0 right-0 flex items-center justify-center text-light-text-muted hover:text-primary cursor-pointer"
              >
                <FiX size={16} />
              </button>
            )}
          </div>

          {/* Filtering Summary control line */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-border pb-4 dark:border-dark-border">
            <span className="text-xs text-light-text-muted font-bold uppercase tracking-wider">
              {searchQuery ? `Search results for "${searchQuery}"` : "Shop All Categories"}
              <span className="ml-2 font-normal text-light-text-muted font-mono">
                ({sortedProducts.length} products found)
              </span>
            </span>

            <div className="flex items-center gap-3">
              <div className="flex border border-light-border dark:border-dark-border rounded-xl overflow-hidden bg-bg-warm dark:bg-dark-surface text-xs select-none">
                <button
                  onClick={() => setIsGrid(true)}
                  className={cn(
                    "min-h-11 min-w-11 px-3 py-1 hover:bg-bg-soft/50 cursor-pointer",
                    isGrid ? "bg-blush/60 dark:bg-dark-surface-hover text-primary font-bold" : "text-light-text-muted",
                  )}
                >
                  Grid
                </button>
                <button
                  onClick={() => setIsGrid(false)}
                  className={cn(
                    "min-h-11 min-w-11 px-3 py-1 hover:bg-bg-soft/50 cursor-pointer",
                    !isGrid ? "bg-blush/60 dark:bg-dark-surface-hover text-primary font-bold" : "text-light-text-muted",
                  )}
                >
                  List
                </button>
              </div>

              <select
                aria-label="Sort products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="min-h-11 text-xs font-bold uppercase tracking-wider bg-bg-warm text-light-text-main dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-full py-2 px-4 focus:outline-none"
              >
                <option value="relevance">Relevance</option>
                <option value="best-selling">Featured</option>
                <option value="newest">Newest First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Products listings catalog */}
          {loading ? (
            <ProductGridSkeleton count={6} colsClass="grid-cols-2 md:grid-cols-3" />
          ) : sortedProducts.length === 0 ? (
            <EmptyState
              title="No matching pieces"
              description="Try clearing or adjusting your search filters."
              action={
                <Button variant="outline" onClick={handleResetFilters}>
                  Clear all filters
                </Button>
              }
            />
          ) : (
            <div
              className={cn(
                isGrid ? "grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6" : "space-y-4",
              )}
            >
              {sortedProducts.map((p) => {
                if (!isGrid) {
                  // LIST VIEW
                  return (
                    <div
                      key={p.id}
                      onClick={() => navigate(`/product/${p.id}`)}
                      className="group border border-light-border dark:border-dark-border rounded-3xl p-4 bg-bg-warm dark:bg-dark-surface hover:shadow-md transition-all flex items-center gap-4 text-left cursor-pointer"
                    >
                      <div className="w-20 h-24 rounded-2xl overflow-hidden bg-blush knit flex-shrink-0 flex items-center justify-center">
                        {p.image || p.images?.[0] ? (
                          <img
                            src={p.image || p.images?.[0]}
                            alt={p.name}
                            width={160}
                            height={192}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="font-serif text-xl text-ink/70 dark:text-blush">
                            {(p.name || "M").slice(0, 1).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0 space-y-1">
                        <span className="text-[11px] text-highlight uppercase font-bold tracking-widest">
                          {p.category}
                        </span>
                        <h4 className="font-serif font-normal text-base text-light-text-main group-hover:text-primary transition-colors truncate">
                          {p.name}
                        </h4>
                        <p className="text-xs text-light-text-muted line-clamp-1 font-normal">
                          {p.description}
                        </p>
                      </div>
                      <div className="text-right flex flex-col items-end gap-2">
                        <span className="text-base font-sans font-bold text-light-text-main">
                          {formatPrice(p.price)}
                        </span>
                        <button
                          onClick={(e) => handleAddToCart(e, p)}
                          disabled={!p.inStock}
                          className="bg-primary hover:bg-primary-hover text-[#fbf6ee] px-4 min-h-11 rounded-full text-xs font-bold cursor-pointer active:scale-[0.98] disabled:opacity-50"
                        >
                          {p.inStock ? "Add to cart" : "Sold out"}
                        </button>
                      </div>
                    </div>
                  );
                }

                // UNIFIED GRID CARD
                return <ProductCard key={p.id} product={p} />;
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShopPage;
