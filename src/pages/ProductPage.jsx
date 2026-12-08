import React, { useState, useEffect, useMemo } from "react";
import { usePageTitle } from "../hooks/usePageTitle";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  useProducts,
  useCart,
  useWishlist,
  useNotification,
  useSettings,
  useAuth,
} from "../hooks";
import { Button, ProductCard } from "../components";
import {
  FiHeart,
  FiShoppingCart,
  FiInstagram,
  FiStar,
  FiMinus,
  FiPlus,
  FiCheck,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";
import {
  formatPrice,
  formatDate,
  instagramDmUrl,
  productPath,
  copyInstagramInquiry,
} from "../utils/formatters";
import { cn } from "../utils/cn";
import { ReviewService, ProductService } from "../services";

const COLOR_TOKEN_MAP = {
  cherry: "var(--color-cherry)",
  crimson: "var(--color-cherry-deep)",
  red: "var(--color-cherry)",
  rust: "var(--color-cherry-deep)",
  clay: "var(--color-blush)",
  cream: "var(--color-cream)",
  ivory: "var(--color-ivory)",
  white: "var(--color-cream)",
  oatmeal: "var(--color-oat)",
  oat: "var(--color-oat)",
  sand: "var(--color-oat)",
  beige: "var(--color-oat)",
  sage: "var(--color-sage)",
  mint: "var(--color-sage)",
  green: "var(--color-sage)",
  olive: "var(--color-sage)",
  blush: "var(--color-blush)",
  pink: "var(--color-blush)",
  rose: "var(--color-blush)",
  lilac: "#C8A2C8",
  purple: "#8E6BA8",
  brown: "var(--color-walnut)",
  walnut: "var(--color-walnut)",
  espresso: "var(--color-walnut)",
  chocolate: "var(--color-walnut)",
  ink: "var(--color-walnut)",
  black: "var(--color-walnut)",
};

const resolveColorSwatch = (colorName = "") => {
  const key = colorName.trim().toLowerCase();
  for (const [tokenKey, cssVal] of Object.entries(COLOR_TOKEN_MAP)) {
    if (key.includes(tokenKey)) return cssVal;
  }
  if (typeof CSS !== "undefined" && CSS.supports?.("color", key)) {
    return key;
  }
  return "var(--color-oat)";
};

const DARK_SWATCH_KEYS = ["terracotta", "rust", "green", "olive", "brown", "espresso", "chocolate", "ink", "black"];

const isDarkSwatch = (colorName = "") => {
  const key = colorName.trim().toLowerCase();
  return DARK_SWATCH_KEYS.some((k) => key.includes(k));
};

const isMeaningfulOption = (val, ignored) => {
  if (!val) return false;
  return !ignored.includes(val.trim().toLowerCase());
};

export const ProductPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, getProductById, getRelatedProducts, loading: catalogLoading } = useProducts();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { showSuccess, showError } = useNotification();
  const { settings } = useSettings();
  const { isAuthenticated } = useAuth();

  const contextProduct = getProductById(id);
  const [fetchedProduct, setFetchedProduct] = useState(null);
  const [isFetchingSingle, setIsFetchingSingle] = useState(false);

  useEffect(() => {
    setFetchedProduct(null);
    if (!id || id === "undefined" || id === "null") return;
    if (catalogLoading || contextProduct) {
      setIsFetchingSingle(false);
      return;
    }
    let active = true;
    setIsFetchingSingle(true);
    ProductService.getProductById(id)
      .then((res) => {
        if (active) setFetchedProduct(res);
      })
      .finally(() => {
        if (active) setIsFetchingSingle(false);
      });
    return () => {
      active = false;
    };
  }, [id, catalogLoading, contextProduct]);

  const product = contextProduct || (fetchedProduct?.id === id ? fetchedProduct : null);
  usePageTitle(product?.name || "Product", product?.description);

  const [activeIndex, setActiveIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [productReviews, setProductReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [isAdding, setIsAdding] = useState(false);

  // Inline review composer state
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const variants = useMemo(() => product?.variants || [], [product]);

  // Extract unique meaningful colors & sizes from variants or comma-separated strings
  const colorOptions = useMemo(() => {
    const raw = variants.length
      ? variants.map((v) => v.color).filter(Boolean)
      : product?.colors || [];
    const split = raw.flatMap((entry) =>
      variants.length <= 1 && entry.includes(",")
        ? entry.split(",").map((s) => s.trim())
        : [entry.trim()],
    );
    return [...new Set(split)].filter((c) => isMeaningfulOption(c, ["default", "none"]));
  }, [variants, product]);

  const sizeOptions = useMemo(() => {
    const raw = variants.length
      ? variants.map((v) => v.size).filter(Boolean)
      : product?.sizes || [];
    return [...new Set(raw.map((s) => s.trim()))].filter((s) =>
      isMeaningfulOption(s, ["standard", "default", "one size"]),
    );
  }, [variants, product]);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (product) {
      setActiveIndex(0);
      setSelectedColor(colorOptions[0] || variants[0]?.color || "");
      setSelectedSize(sizeOptions[0] || variants[0]?.size || "");
      setQuantity(1);
      getRelatedProducts(product.id).then(setRelated);
    }
  }, [id, product?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!product?.id) return;
    ReviewService.getReviews({ productId: product.id, status: "APPROVED" }).then(setProductReviews);
  }, [product?.id]);

  const handleSelectColor = (col) => {
    setSelectedColor(col);
    if (variants.length > 1) {
      const exactMatch = variants.find((v) => v.color === col && v.size === selectedSize);
      if (!exactMatch) {
        const firstForColor = variants.find((v) => v.color === col);
        if (firstForColor?.size) setSelectedSize(firstForColor.size);
      }
    }
  };

  const handleSelectSize = (sz) => {
    setSelectedSize(sz);
    if (variants.length > 1) {
      const exactMatch = variants.find((v) => v.size === sz && v.color === selectedColor);
      if (!exactMatch) {
        const firstForSize = variants.find((v) => v.size === sz);
        if (firstForSize?.color) setSelectedColor(firstForSize.color);
      }
    }
  };
  // Match active variant from selected color & size
  const activeVariant = useMemo(() => {
    if (variants.length === 0) return null;
    const match = variants.find((v) => {
      const colorOk =
        !selectedColor ||
        v.color === selectedColor ||
        (variants.length === 1 && v.color?.toLowerCase().includes(selectedColor.toLowerCase()));
      const sizeOk = !selectedSize || v.size === selectedSize;
      return colorOk && sizeOk;
    });
    if (match) return match;
    const byColor = variants.find((v) => v.color === selectedColor);
    return byColor || variants[0];
  }, [variants, selectedColor, selectedSize]);

  const activePrice = activeVariant?.price ?? product?.price ?? 0;
  const maxStock =
    activeVariant?.inventory?.quantity !== undefined
      ? activeVariant.inventory.quantity
      : (product?.quantity ?? 0);
  const inStock = maxStock > 0;

  // Clamp quantity when variant stock changes
  useEffect(() => {
    if (maxStock > 0 && quantity > maxStock) {
      setQuantity(maxStock);
    } else if (maxStock === 0 && quantity !== 1) {
      setQuantity(1);
    }
  }, [maxStock, quantity]);

  if ((catalogLoading || isFetchingSingle) && !product) {
    return (
      <div className="w-full max-w-7xl mx-auto px-6 py-20 text-center">
        <p className="text-sm text-light-text-muted">Loading product…</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="w-full max-w-7xl mx-auto px-6 py-20 text-center">
        <p className="text-sm text-light-text-muted">Product not found.</p>
        <Link
          to="/shop"
          className="mt-4 inline-flex items-center min-h-11 px-6 rounded-full bg-cherry text-ivory text-xs font-bold uppercase tracking-wider"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  const galleryImages = (product.images?.length ? product.images : [product.image]).filter(Boolean);
  const safeIndex = activeIndex < galleryImages.length ? activeIndex : 0;
  const goToPrev = () =>
    setActiveIndex((prev) => (prev <= 0 ? galleryImages.length - 1 : prev - 1));
  const goToNext = () =>
    setActiveIndex((prev) => (prev >= galleryImages.length - 1 ? 0 : prev + 1));
  const liked = isInWishlist(product.id);

  const avgRating =
    productReviews.length > 0
      ? (productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length).toFixed(1)
      : null;

  const handleQtyChange = (delta) => {
    setQuantity((prev) => {
      const next = prev + delta;
      if (next < 1) return 1;
      if (maxStock > 0 && next > maxStock) return maxStock;
      return next;
    });
  };

  const handleAddToCart = async () => {
    if (!inStock) return;
    if (!isAuthenticated) {
      showError("Please create an account or sign in to add items to your cart.");
      navigate("/register", { state: { from: productPath(product) || `/product/${id}` } });
      return;
    }
    setIsAdding(true);
    try {
      const ok = await addToCart(product, quantity, activeVariant);
      if (ok) {
        showSuccess(`Added ${quantity} "${product.name}" to cart.`);
      }
    } finally {
      setIsAdding(false);
    }
  };

  const handleWishlist = () => {
    if (!isAuthenticated) {
      showError("Please create an account or sign in to save items to your wishlist.");
      navigate("/register", { state: { from: productPath(product) || `/product/${id}` } });
      return;
    }
    toggleWishlist(product);
    showSuccess(
      liked ? `Removed "${product.name}" from wishlist.` : `Saved "${product.name}" to wishlist.`,
    );
  };

  const igDmUrl = instagramDmUrl(settings?.instagram);
  const igProductMessage = [
    `Hi! I'm interested in "${product.name}" (${formatPrice(activePrice)})`,
    isMeaningfulOption(selectedColor, ["default", "standard"]) ? `Colour: ${selectedColor}` : "",
    isMeaningfulOption(selectedSize, ["default", "standard"]) ? `Size: ${selectedSize}` : "",
    typeof window !== "undefined" ? `Link: ${window.location.href}` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  // Real data-driven detail rows (hide any row with no real data)
  const dimensionParts = [
    activeVariant?.length && activeVariant?.width && activeVariant?.height
      ? `${activeVariant.length} × ${activeVariant.width} × ${activeVariant.height} cm`
      : null,
    activeVariant?.weight ? `${activeVariant.weight} kg` : null,
  ].filter(Boolean);

  const sizeAndDetailsText = [
    product.material ? `Material: ${product.material}` : null,
    sizeOptions.length > 0 ? `Available sizes: ${sizeOptions.join(", ")}` : null,
    activeVariant?.size && !isMeaningfulOption(activeVariant.size, ["standard", "default"])
      ? `Selected size: ${activeVariant.size}`
      : null,
    dimensionParts.length ? `Dimensions: ${dimensionParts.join(" • ")}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const shippingText =
    settings?.shippingPolicy?.trim() ||
    (settings?.shippingCharge || settings?.freeShippingAbove
      ? `${settings.shippingCharge ? `Standard shipping ${formatPrice(settings.shippingCharge)}. ` : ""}${
          settings.freeShippingAbove
            ? `Free shipping on orders above ${formatPrice(settings.freeShippingAbove)}.`
            : ""
        }`.trim()
      : "");

  const careFaq = (settings?.faqs || []).find((f) => /care/i.test(f.question || ""));
  const careText = product.care?.trim() || careFaq?.answer?.trim() || "";

  const detailRows = [
    sizeAndDetailsText && { label: "Size & details", value: sizeAndDetailsText },
    shippingText && { label: "Shipping", value: shippingText },
    careText && { label: "Care", value: careText },
  ].filter(Boolean);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showError("Please sign in to write a review.");
      navigate("/login", { state: { from: productPath(product) || `/product/${id}` } });
      return;
    }
    if (!reviewText.trim()) {
      showError("Please enter your review text.");
      return;
    }
    setIsSubmittingReview(true);
    try {
      await ReviewService.addReview(product.id, {
        rating: reviewRating,
        comment: reviewText.trim(),
      });
      showSuccess("Thank you! Your review has been submitted for approval.");
      setReviewText("");
      setReviewRating(5);
      setShowReviewForm(false);
    } catch (err) {
      showError(err.message || "Could not submit your review.");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-10 py-8 md:py-12 text-left space-y-12 overflow-x-hidden">
      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="text-xs font-medium text-light-text-muted flex flex-wrap items-center gap-1.5"
      >
        <Link to="/" className="min-w-11 min-h-11 inline-flex items-center justify-center hover:text-primary">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link to="/shop" className="min-w-11 min-h-11 inline-flex items-center justify-center hover:text-primary">
          Shop
        </Link>
        {product.category && (
          <>
            <span aria-hidden="true">/</span>
            <Link
              to={`/category/${product.categorySlug || product.category}`}
              className="min-h-11 inline-flex items-center hover:text-primary capitalize"
            >
              {product.category}
            </Link>
          </>
        )}
        <span aria-hidden="true">/</span>
        <span className="text-light-text-main font-semibold truncate max-w-[200px] sm:max-w-none">
          {product.name}
        </span>
      </nav>

      {/* Main Two-Column Product Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: 1:1 Ecommerce Image Slider + All Thumbnails */}
        <div className="lg:col-span-6 space-y-4">
          <div
            className="relative aspect-square w-full rounded-[20px] overflow-hidden bg-oat knit border border-light-border dark:border-dark-border select-none stitch-photo-frame"
            tabIndex={galleryImages.length > 1 ? 0 : undefined}
            onKeyDown={(e) => {
              if (galleryImages.length <= 1) return;
              if (e.key === "ArrowLeft") goToPrev();
              if (e.key === "ArrowRight") goToNext();
            }}
            onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
            onTouchEnd={(e) => {
              if (touchStartX === null || galleryImages.length <= 1) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX;
              const delta = touchStartX - endX;
              if (delta > 40) goToNext();
              else if (delta < -40) goToPrev();
              setTouchStartX(null);
            }}
          >
            {galleryImages.length > 0 ? (
              <>
                <div
                  className="flex h-full w-full transition-transform duration-300 ease-out"
                  style={{ transform: `translateX(-${safeIndex * 100}%)` }}
                >
                  {galleryImages.map((img, idx) => (
                    <img
                      key={`${img}-${idx}`}
                      src={img}
                      alt={`${product.name} photo ${idx + 1}`}
                      className="w-full h-full shrink-0 object-cover object-center"
                    />
                  ))}
                </div>

                {galleryImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={goToPrev}
                      aria-label="Previous photo"
                      className="absolute left-3 top-1/2 -translate-y-1/2 z-10 min-w-11 min-h-11 rounded-full bg-bg-warm/90 dark:bg-dark-surface/90 border border-light-border dark:border-dark-border text-light-text-main hover:text-primary shadow-sm inline-flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <FiChevronLeft size={20} />
                    </button>
                    <button
                      type="button"
                      onClick={goToNext}
                      aria-label="Next photo"
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-10 min-w-11 min-h-11 rounded-full bg-bg-warm/90 dark:bg-dark-surface/90 border border-light-border dark:border-dark-border text-light-text-main hover:text-primary shadow-sm inline-flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <FiChevronRight size={20} />
                    </button>

                    <div
                      aria-label="Photo indicator dots"
                      className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-0.5 rounded-full bg-bg-warm/85 dark:bg-dark-surface/85 px-2 border border-light-border/70 dark:border-dark-border backdrop-blur-xs max-w-[90%] overflow-x-auto"
                    >
                      {galleryImages.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          aria-label={`Go to photo ${idx + 1}`}
                          className="min-w-8 min-h-11 inline-flex items-center justify-center cursor-pointer"
                        >
                          <span
                            className={cn(
                              "h-2 rounded-full transition-all block",
                              safeIndex === idx
                                ? "w-5 bg-primary"
                                : "w-2 bg-light-text-muted/40 hover:bg-primary/60",
                            )}
                          />
                        </button>
                      ))}
                    </div>

                    <span className="absolute top-3 right-3 z-10 rounded-full bg-bg-warm/85 dark:bg-dark-surface/85 px-3 py-1 text-xs font-bold text-light-text-main border border-light-border/70 dark:border-dark-border">
                      {safeIndex + 1} / {galleryImages.length}
                    </span>
                  </>
                )}
              </>
            ) : (
              <div
                className="w-full h-full flex flex-col items-center justify-center text-ink/70 dark:text-blush p-6 text-center"
                aria-label={`${product.name} photo placeholder`}
              >
                <span className="text-5xl font-serif mb-2">
                  {(product.name || "M").slice(0, 1).toUpperCase()}
                </span>
                <span className="text-xs uppercase tracking-widest font-semibold">
                  Handmade crochet
                </span>
              </div>
            )}
          </div>

          {galleryImages.length > 1 && (
            <div
              className="flex gap-2.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-6 sm:overflow-visible sm:pb-0 max-w-full"
              role="group"
              aria-label="Product thumbnails"
            >
              {galleryImages.map((img, idx) => {
                const selected = safeIndex === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`View photo ${idx + 1} of ${product.name}`}
                    aria-pressed={selected}
                    className={cn(
                      "w-16 h-16 shrink-0 sm:w-full sm:h-auto min-w-11 min-h-11 aspect-square rounded-2xl overflow-hidden bg-bg-soft transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-primary",
                      selected
                        ? "border-2 border-primary"
                        : "border border-light-border hover:border-primary/60 dark:border-dark-border",
                    )}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover object-center" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Product Info & Controls */}
        <div className="lg:col-span-6 space-y-6">
          {/* Stock pill */}
          <div>
            <span
              className={cn(
                "inline-flex items-center rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider",
                inStock
                  ? "bg-blush-soft text-walnut border border-walnut/15 dark:bg-dark-surface dark:text-[#f5ebdd]"
                  : "bg-walnut text-ivory",
              )}
            >
              {inStock ? "In stock" : "Sold out"}
            </span>
          </div>

          {/* Serif Product Name */}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-light-text-main leading-tight">
            {product.name}
          </h1>

          {/* Price in Lora 700 30px cherry + Review Summary */}
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-[30px] font-serif font-bold text-cherry dark:text-[#f27a8b] leading-none">
              {formatPrice(activePrice)}
            </span>
            <span className="h-5 w-px bg-light-border dark:bg-dark-border" aria-hidden="true" />
            <a
              href="#reviews"
              className="min-h-11 inline-flex items-center gap-1.5 text-sm text-light-text-muted hover:text-cherry transition-colors underline-offset-4 hover:underline"
            >
              {productReviews.length > 0 ? (
                <>
                  <FiStar className="fill-cherry text-cherry dark:fill-[#f27a8b] dark:text-[#f27a8b]" size={16} />
                  <strong className="text-light-text-main">{avgRating}</strong>
                  <span>({productReviews.length} reviews)</span>
                </>
              ) : (
                <span>No reviews yet</span>
              )}
            </a>
          </div>

          {/* Description */}
          {product.description && (
            <p className="text-[17px] text-light-text-muted leading-relaxed">
              {product.description}
            </p>
          )}

          {/* Colour Selector (dashed pills filling walnut when selected) */}
          {colorOptions.length > 0 && (
            <div className="space-y-2.5">
              <div className="text-sm font-bold text-light-text-main">
                Colour:{" "}
                <span className="text-light-text-muted font-normal">
                  {selectedColor || colorOptions[0]}
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5" role="group" aria-label="Select colour">
                {colorOptions.map((col) => {
                  const active = selectedColor === col;
                  return (
                    <button
                      key={col}
                      type="button"
                      onClick={() => handleSelectColor(col)}
                      aria-pressed={active}
                      className={cn(
                        "min-h-11 px-4 py-1.5 rounded-full text-sm font-bold border-2 transition-colors cursor-pointer inline-flex items-center gap-2",
                        active
                          ? "bg-walnut text-ivory border-walnut"
                          : "border-dashed border-walnut/45 dark:border-dark-border bg-cream dark:bg-dark-surface text-light-text-main hover:border-cherry",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className="w-4 h-4 rounded-full border border-walnut/25 shrink-0"
                        style={{ backgroundColor: resolveColorSwatch(col) }}
                      />
                      <span>{col}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size Selector (dashed pills filling walnut when selected) */}
          {sizeOptions.length > 0 && (
            <div className="space-y-2.5">
              <div className="text-sm font-bold text-light-text-main">
                Size:{" "}
                <span className="text-light-text-muted font-normal">
                  {selectedSize || sizeOptions[0]}
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5" role="group" aria-label="Select size">
                {sizeOptions.map((sz) => {
                  const active = selectedSize === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => handleSelectSize(sz)}
                      aria-pressed={active}
                      className={cn(
                        "min-h-11 px-5 rounded-full text-sm font-bold border-2 transition-colors cursor-pointer",
                        active
                          ? "bg-walnut text-ivory border-walnut"
                          : "border-dashed border-walnut/45 dark:border-dark-border bg-cream dark:bg-dark-surface text-light-text-main hover:border-cherry",
                      )}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity Stepper (40px blush circle buttons inside 44px tap area) + Full-width Primary Button */}
          <div className="space-y-3.5 pt-2">
            <div className="flex items-center justify-between gap-4">
              <div
                className="inline-flex items-center gap-2"
                role="group"
                aria-label="Quantity"
              >
                <button
                  type="button"
                  onClick={() => handleQtyChange(-1)}
                  disabled={!inStock || quantity <= 1}
                  aria-label="Decrease quantity"
                  className="min-w-11 min-h-11 inline-flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed group/qty"
                >
                  <span className="w-10 h-10 rounded-full bg-blush group-hover/qty:bg-blush-soft text-walnut inline-flex items-center justify-center transition-colors">
                    <FiMinus size={16} />
                  </span>
                </button>
                <span
                  className="w-10 text-center text-base font-bold text-light-text-main select-none"
                  aria-live="polite"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => handleQtyChange(1)}
                  disabled={!inStock || (maxStock > 0 && quantity >= maxStock)}
                  aria-label="Increase quantity"
                  className="min-w-11 min-h-11 inline-flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed group/qty"
                >
                  <span className="w-10 h-10 rounded-full bg-blush group-hover/qty:bg-blush-soft text-walnut inline-flex items-center justify-center transition-colors">
                    <FiPlus size={16} />
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleWishlist}
                aria-label={liked ? "Remove from wishlist" : "Save to wishlist"}
                aria-pressed={liked}
                className="min-w-11 min-h-11 px-4 rounded-full border-2 border-dashed border-walnut/35 dark:border-dark-border bg-cream dark:bg-dark-surface text-light-text-main hover:border-cherry inline-flex items-center justify-center gap-2 text-sm font-bold transition-colors cursor-pointer"
              >
                <FiHeart
                  className={cn("w-4 h-4", liked && "fill-cherry text-cherry dark:fill-[#f27a8b] dark:text-[#f27a8b]")}
                />
                <span>{liked ? "Saved" : "Save"}</span>
              </button>
            </div>

            <Button
              type="button"
              variant="primary"
              fullWidth
              onClick={handleAddToCart}
              disabled={!inStock || isAdding}
              loading={isAdding}
              iconLeft={<FiShoppingCart size={18} />}
            >
              {inStock ? "Add to cart" : "Sold out"}
            </Button>

            {inStock && maxStock <= 5 && (
              <p className="text-xs text-cherry dark:text-[#f27a8b] font-bold">
                Only {maxStock} left in stock
              </p>
            )}

            <p className="text-xs text-light-text-muted">
              Handmade with care · Processed in 4–5 days after UPI confirmation
            </p>

            {/* Instagram DM Outline Button (only if handle is set in Settings) */}
            {igDmUrl && (
              <div className="space-y-1.5">
                <a
                  href={igDmUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => copyInstagramInquiry(igProductMessage, showSuccess)}
                  className="w-full min-h-11 rounded-full border-2 border-walnut dark:border-dark-border text-light-text-main hover:bg-walnut hover:text-ivory inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-bold transition-colors"
                >
                  <FiInstagram size={18} />
                  <span>Message us on Instagram</span>
                </a>
                <p className="text-[11px] text-light-text-muted text-center">
                  Product name &amp; link are copied automatically so you can paste them in DM.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Simple Details Rows (hidden if no real data) */}
      {detailRows.length > 0 && (
        <section
          aria-label="Product details"
          className="border-t-2 border-dashed border-cherry/25 dark:border-dark-border pt-8 divide-y-2 divide-dashed divide-cherry/20 dark:divide-dark-border"
        >
          {detailRows.map((row) => (
            <div
              key={row.label}
              className="py-5 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 items-start"
            >
              <h2 className="md:col-span-3 text-sm font-serif font-semibold text-light-text-main">
                {row.label}
              </h2>
              <p className="md:col-span-9 text-sm text-light-text-muted leading-relaxed whitespace-pre-line">
                {row.value}
              </p>
            </div>
          ))}
        </section>
      )}

      {/* Reviews Section */}
      <section
        id="reviews"
        className="border-t border-light-border dark:border-dark-border pt-10 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-serif font-normal text-light-text-main">
              Customer reviews {productReviews.length > 0 ? `(${productReviews.length})` : ""}
            </h2>
            {productReviews.length === 0 && (
              <p className="text-sm text-light-text-muted mt-1">
                No reviews yet — be the first to share your thoughts.
              </p>
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              if (!isAuthenticated) {
                showError("Please sign in to write a review.");
                navigate("/login", { state: { from: productPath(product) || `/product/${id}` } });
                return;
              }
              setShowReviewForm((prev) => !prev);
            }}
            className="min-h-11 rounded-full px-6 text-sm"
          >
            {showReviewForm ? "Cancel" : "Write a review"}
          </Button>
        </div>

        {showReviewForm && (
          <form
            onSubmit={handleSubmitReview}
            className="p-6 rounded-[26px] bg-cream border-2 border-dashed border-cherry/33 dark:bg-dark-surface dark:border-dark-border space-y-4 max-w-2xl"
          >
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-light-text-muted block">
                Rating
              </span>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    aria-label={`${star} star${star > 1 ? "s" : ""}`}
                    aria-pressed={reviewRating === star}
                    className="min-w-11 min-h-11 rounded-full inline-flex items-center justify-center border border-light-border bg-bg-warm cursor-pointer dark:bg-dark-bg dark:border-dark-border"
                  >
                    <FiStar
                      size={18}
                      className={cn(
                        star <= reviewRating
                          ? "fill-primary text-primary"
                          : "text-light-text-muted",
                      )}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="product-review-text"
                className="text-xs font-bold uppercase tracking-wider text-light-text-muted block"
              >
                Your review
              </label>
              <textarea
                id="product-review-text"
                rows={4}
                required
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Share what you loved about this handmade piece..."
                className="w-full rounded-2xl border border-light-border bg-bg-warm px-4 py-3 text-sm text-light-text-main focus:border-primary focus:outline-none dark:bg-dark-bg dark:border-dark-border"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              loading={isSubmittingReview}
              className="min-h-11 rounded-full px-8"
            >
              Submit review
            </Button>
          </form>
        )}

        {productReviews.length > 0 && (
          <div className="divide-y divide-light-border dark:divide-dark-border">
            {productReviews.map((rev) => (
              <article key={rev.id} className="py-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="font-serif text-base text-light-text-main">
                    {rev.userName}
                  </strong>
                  <span className="text-xs text-light-text-muted">{formatDate(rev.date)}</span>
                </div>
                <div className="flex items-center gap-1 text-primary" aria-label={`${rev.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <FiStar
                      key={i}
                      size={14}
                      className={i < rev.rating ? "fill-primary text-primary" : "text-light-border"}
                    />
                  ))}
                </div>
                <p className="text-sm text-light-text-muted leading-relaxed">{rev.comment}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="border-t-2 border-dashed border-cherry/20 dark:border-dark-border pt-10 space-y-6">
          <h2 className="font-serif font-bold text-2xl sm:text-3xl text-light-text-main">
            You may also love
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related
              .slice(0, 4)
              .map((r) => products.find((item) => item.id === r.id) || r)
              .map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductPage;
