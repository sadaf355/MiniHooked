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
  FiMessageCircle,
  FiStar,
  FiMinus,
  FiPlus,
  FiCheck,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";
import { formatPrice, formatDate } from "../utils/formatters";
import { cn } from "../utils/cn";
import { ReviewService } from "../services";

const COLOR_TOKEN_MAP = {
  terracotta: "var(--color-primary)",
  rust: "var(--color-primary-hover)",
  clay: "var(--color-secondary)",
  cream: "var(--color-bg-warm)",
  ivory: "var(--color-bg-warm)",
  white: "var(--color-bg-warm)",
  oatmeal: "var(--color-bg-soft)",
  sand: "var(--color-sand)",
  beige: "var(--color-sand)",
  sage: "var(--color-sage-soft)",
  mint: "var(--color-sage-soft)",
  green: "var(--color-highlight)",
  olive: "var(--color-highlight)",
  blush: "var(--color-blush)",
  pink: "var(--color-blush)",
  rose: "var(--color-secondary)",
  lavender: "var(--color-lavender)",
  lilac: "var(--color-lavender)",
  purple: "var(--color-lavender)",
  brown: "var(--color-ink)",
  espresso: "var(--color-ink)",
  chocolate: "var(--color-ink)",
  ink: "var(--color-ink)",
  black: "var(--color-ink)",
};

const resolveColorSwatch = (colorName = "") => {
  const key = colorName.trim().toLowerCase();
  for (const [tokenKey, cssVal] of Object.entries(COLOR_TOKEN_MAP)) {
    if (key.includes(tokenKey)) return cssVal;
  }
  if (typeof CSS !== "undefined" && CSS.supports?.("color", key)) {
    return key;
  }
  return "var(--color-sand)";
};

const DARK_SWATCH_KEYS = ["terracotta", "rust", "green", "olive", "brown", "espresso", "chocolate", "ink", "black"];

const isDarkSwatch = (colorName = "") => {
  const key = colorName.trim().toLowerCase();
  return DARK_SWATCH_KEYS.some((k) => key.includes(k));
};
const toWhatsAppNumber = (value) => {
  const digits = String(value || "").replace(/\D/g, "");
  return digits.length === 10 ? `91${digits}` : digits;
};

const isMeaningfulOption = (val, ignored) => {
  if (!val) return false;
  return !ignored.includes(val.trim().toLowerCase());
};

export const ProductPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getProductById, getRelatedProducts } = useProducts();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { showSuccess, showError } = useNotification();
  const { settings } = useSettings();
  const { isAuthenticated } = useAuth();

  const product = getProductById(id);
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

  if (!product) {
    return (
      <div className="w-full max-w-7xl mx-auto px-6 py-20 text-center">
        <p className="text-sm text-light-text-muted">Product not found.</p>
        <Link
          to="/shop"
          className="mt-4 inline-flex items-center min-h-11 px-6 rounded-full bg-primary text-[#fbf6ee] text-xs font-bold uppercase tracking-wider"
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
    toggleWishlist(product);
    showSuccess(
      liked ? `Removed "${product.name}" from wishlist.` : `Saved "${product.name}" to wishlist.`,
    );
  };

  const whatsappDigits = toWhatsAppNumber(settings?.whatsappNumber);
  const whatsappUrl = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        `Hi! I have a question about "${product.name}": ${typeof window !== "undefined" ? window.location.href : ""}`,
      )}`
    : "";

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
      navigate("/login", { state: { from: `/product/${product.id}` } });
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
            className="relative aspect-square w-full rounded-3xl overflow-hidden bg-blush knit border border-light-border dark:border-dark-border select-none"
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

                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 rounded-full bg-bg-warm/85 dark:bg-dark-surface/85 px-3 py-1.5 border border-light-border/70 dark:border-dark-border backdrop-blur-xs">
                      {galleryImages.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          aria-label={`Go to photo ${idx + 1}`}
                          className={cn(
                            "h-2 rounded-full transition-all cursor-pointer",
                            safeIndex === idx
                              ? "w-5 bg-primary"
                              : "w-2 bg-light-text-muted/40 hover:bg-primary/60",
                          )}
                        />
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
              className="grid grid-cols-5 sm:grid-cols-6 gap-2.5"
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
                      "min-w-11 min-h-11 aspect-square rounded-2xl overflow-hidden bg-bg-soft transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-primary",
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
                  ? "bg-sage-soft text-highlight dark:bg-dark-surface dark:text-sage-soft"
                  : "bg-blush text-primary dark:bg-dark-surface dark:text-blush",
              )}
            >
              {inStock ? "In stock" : "Sold out"}
            </span>
          </div>

          {/* Serif Product Name */}
          <h1 className="text-3xl sm:text-4xl font-serif font-normal text-light-text-main leading-tight">
            {product.name}
          </h1>

          {/* Review Summary + Link to Reviews Section */}
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-2xl font-serif font-semibold text-light-text-main">
              {formatPrice(activePrice)}
            </span>
            <span className="h-5 w-px bg-light-border dark:bg-dark-border" aria-hidden="true" />
            <a
              href="#reviews"
              className="min-h-11 inline-flex items-center gap-1.5 text-sm text-light-text-muted hover:text-primary transition-colors underline-offset-4 hover:underline"
            >
              {productReviews.length > 0 ? (
                <>
                  <FiStar className="fill-primary text-primary" size={16} />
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
            <p className="text-sm sm:text-base text-light-text-muted leading-relaxed">
              {product.description}
            </p>
          )}

          {/* Colour Selector (44px round chips + selected colour name) */}
          {colorOptions.length > 0 && (
            <div className="space-y-2.5">
              <div className="text-sm font-medium text-light-text-main">
                Colour:{" "}
                <span className="text-light-text-muted font-normal">
                  {selectedColor || colorOptions[0]}
                </span>
              </div>
              <div className="flex flex-wrap gap-3" role="group" aria-label="Select colour">
                {colorOptions.map((col) => {
                  const active = selectedColor === col;
                  return (
                    <button
                      key={col}
                      type="button"
                      onClick={() => handleSelectColor(col)}
                      aria-label={`Colour ${col}`}
                      aria-pressed={active}
                      title={col}
                      className={cn(
                        "w-11 h-11 min-w-11 min-h-11 rounded-full border-2 transition-transform cursor-pointer flex items-center justify-center focus-visible:outline-2 focus-visible:outline-primary",
                        active
                          ? "border-primary scale-105 ring-2 ring-primary/30"
                          : "border-light-border hover:scale-105 dark:border-dark-border",
                      )}
                      style={{ backgroundColor: resolveColorSwatch(col) }}
                    >
                      {active && (
                        <FiCheck
                          size={16}
                          className={cn(
                            "drop-shadow-xs",
                            isDarkSwatch(col) ? "text-[#fbf6ee]" : "text-ink",
                          )}
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size Selector (only if product has meaningful sizes) */}
          {sizeOptions.length > 0 && (
            <div className="space-y-2.5">
              <div className="text-sm font-medium text-light-text-main">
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
                        "min-h-11 px-5 rounded-full text-sm font-medium border transition-colors cursor-pointer",
                        active
                          ? "bg-primary text-[#fbf6ee] border-primary"
                          : "bg-bg-soft text-light-text-main border-light-border hover:border-primary dark:bg-dark-surface dark:border-dark-border",
                      )}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity Stepper + Add to Cart + Wishlist Heart */}
          <div className="space-y-4 pt-2">
            <div className="flex flex-wrap items-center gap-3">
              {/* Rounded Quantity Stepper (44px buttons) */}
              <div
                className="inline-flex items-center rounded-full border border-light-border bg-bg-soft dark:bg-dark-surface dark:border-dark-border"
                role="group"
                aria-label="Quantity"
              >
                <button
                  type="button"
                  onClick={() => handleQtyChange(-1)}
                  disabled={!inStock || quantity <= 1}
                  aria-label="Decrease quantity"
                  className="w-11 h-11 min-w-11 min-h-11 rounded-full inline-flex items-center justify-center text-light-text-main hover:bg-bg-warm/60 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                >
                  <FiMinus size={16} />
                </button>
                <span
                  className="w-10 text-center text-sm font-bold text-light-text-main select-none"
                  aria-live="polite"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => handleQtyChange(1)}
                  disabled={!inStock || (maxStock > 0 && quantity >= maxStock)}
                  aria-label="Increase quantity"
                  className="w-11 h-11 min-w-11 min-h-11 rounded-full inline-flex items-center justify-center text-light-text-main hover:bg-bg-warm/60 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                >
                  <FiPlus size={16} />
                </button>
              </div>

              {/* Terracotta Add to Cart Pill */}
              <Button
                type="button"
                variant="primary"
                onClick={handleAddToCart}
                disabled={!inStock || isAdding}
                loading={isAdding}
                iconLeft={<FiShoppingCart size={16} />}
                className="flex-1 min-w-[180px] min-h-11 rounded-full bg-primary hover:bg-primary-hover text-[#fbf6ee] font-bold text-sm px-6"
              >
                {inStock ? "Add to cart" : "Sold out"}
              </Button>

              {/* Wishlist Heart Button (44px) */}
              <button
                type="button"
                onClick={handleWishlist}
                aria-label={liked ? "Remove from wishlist" : "Save to wishlist"}
                aria-pressed={liked}
                className="w-11 h-11 min-w-11 min-h-11 rounded-full border border-light-border bg-bg-warm hover:bg-bg-soft text-light-text-main inline-flex items-center justify-center transition-colors cursor-pointer dark:bg-dark-surface dark:border-dark-border"
              >
                <FiHeart className={cn("w-5 h-5", liked && "fill-primary text-primary")} />
              </button>
            </div>

            {inStock && maxStock <= 5 && (
              <p className="text-xs text-primary font-medium">
                Only {maxStock} left in stock
              </p>
            )}

            {/* WhatsApp Outline Button (only if WhatsApp number is set in Settings) */}
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-11 rounded-full border-[1.5px] border-light-text-main text-light-text-main hover:bg-bg-soft inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold transition-colors dark:border-dark-border dark:hover:bg-dark-surface"
              >
                <FiMessageCircle size={18} />
                <span>Ask about this piece on WhatsApp</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Simple Details Rows (hidden if no real data) */}
      {detailRows.length > 0 && (
        <section
          aria-label="Product details"
          className="border-t border-light-border dark:border-dark-border pt-8 divide-y divide-light-border dark:divide-dark-border"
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
                navigate("/login", { state: { from: `/product/${product.id}` } });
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
            className="p-6 rounded-3xl bg-bg-soft border border-light-border dark:bg-dark-surface dark:border-dark-border space-y-4 max-w-2xl"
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
        <section className="border-t border-light-border dark:border-dark-border pt-10 space-y-6">
          <h2 className="font-serif font-normal text-2xl text-light-text-main">
            You may also love
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductPage;
