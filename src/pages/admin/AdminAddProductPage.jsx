import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link, useLocation } from "react-router-dom";
import { useProducts, useNotification } from "../../hooks";
import { Button, Input, LoadingSpinner } from "../../components";
import { FiArrowLeft, FiSave, FiImage, FiUploadCloud, FiX } from "react-icons/fi";
import { cn } from "../../utils/cn";
import { formatPrice } from "../../utils/formatters";
import { UploadService } from "../../services";

const YARN_COLORS = {
  "blush pink": "#E29792",
  "mint green": "#9DAA86",
  "lilac": "#C8A2C8",
  "sage green": "#9DAA86",
  "mustard yellow": "#E6C15C",
  "strawberry pink": "#E29792",
  "dusty rose": "#B5213A",
  "soft pink": "#F2B8C0",
  "warm white": "#FFF8EE",
  cream: "#FBF4E8",
  orange: "#E28B5C",
  yellow: "#F4D068",
  purple: "#9C7BB8",
  brown: "#4B3224",
  beige: "#E6D5BC",
  default: "#B5213A",
};

export const AdminAddProductPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const { products, categories, addProduct, updateProduct, getProductById } = useProducts();
  const { showSuccess, showError } = useNotification();

  const isEditMode = !!id;
  const existingProduct = isEditMode ? getProductById(id) : null;

  // Query category pre-select
  const queryParams = new URLSearchParams(location.search);
  const preSelectCategoryId = queryParams.get("categoryId");

  // Form Fields State
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [detailedDesc, setDetailedDesc] = useState("");

  const [price, setPrice] = useState("");
  const [comparePrice, setComparePrice] = useState("");
  const [costPrice, setCostPrice] = useState("");
  const [stockQuantity, setStockQuantity] = useState("10");
  const [sku, setSku] = useState("");
  const [lowStockAlert, setLowStockAlert] = useState("5");

  const [weight, setWeight] = useState("0.25");
  const [dimL, setDimL] = useState("20");
  const [dimW, setDimW] = useState("15");
  const [dimH, setDimH] = useState("15");
  const [shippingClass, setShippingClass] = useState("standard");

  const MAX_PRODUCT_IMAGES = 6;
  const [images, setImages] = useState([]);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [inStock, setInStock] = useState(true);

  const handleFiles = async (fileList) => {
    const selected = Array.from(fileList || []).filter((f) => f.type.startsWith("image/"));
    if (selected.length === 0) return;

    const remaining = MAX_PRODUCT_IMAGES - images.length;
    if (remaining <= 0) {
      showError(`You can add up to ${MAX_PRODUCT_IMAGES} photos per product.`);
      return;
    }

    const batch = selected.slice(0, remaining);
    setIsUploading(true);
    try {
      const uploaded = await UploadService.uploadImages(batch);
      const urls = (uploaded || []).map((u) => u.imageUrl).filter(Boolean);
      if (urls.length > 0) {
        setImages((prev) => [...prev, ...urls].slice(0, MAX_PRODUCT_IMAGES));
        showSuccess(`Uploaded ${urls.length} ${urls.length === 1 ? "photo" : "photos"}.`);
      }
    } catch (err) {
      showError(err.message || "Couldn't upload those images. You can paste image URLs instead.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (images.length >= MAX_PRODUCT_IMAGES) {
      showError(`Maximum ${MAX_PRODUCT_IMAGES} photos allowed.`);
      return;
    }
    setImages((prev) => [...prev, trimmed]);
    setImageUrlInput("");
  };

  const handleMoveImage = (fromIdx, toIdx) => {
    setImages((prev) => {
      if (toIdx < 0 || toIdx >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  };

  const handleRemoveImage = (idx) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const [material, setMaterial] = useState("100% Cotton Yarn");
  const [sizeStr, setSizeStr] = useState("Height: 20 cm");
  const [selectedColors, setSelectedColors] = useState([]);
  const [careInstructions, setCareInstructions] = useState("Spot clean with warm damp cloth");
  const [countryOrigin, setCountryOrigin] = useState("Handmade in India");
  const [tags, setTags] = useState("");

  const [publishStatus, setPublishStatus] = useState("ACTIVE"); // ACTIVE / DRAFT
  const [featured, setFeatured] = useState(false);
  const [publishDate, setPublishDate] = useState("2025-05-24T12:00");

  // Load existing details for Edit Mode
  useEffect(() => {
    if (isEditMode && existingProduct) {
      setName(existingProduct.name);
      setSlug(existingProduct.id);

      // Match category
      const matchCat = categories.find((c) => c.name === existingProduct.category);
      setCategoryId(matchCat?.id || categories[0]?.id || "");

      setShortDesc(existingProduct.description || "");
      setDetailedDesc(existingProduct.description || "");
      setPrice(existingProduct.price.toString());
      setComparePrice((existingProduct.price * 1.2).toFixed(2));
      setCostPrice((existingProduct.price * 0.5).toFixed(2));
      setStockQuantity((existingProduct.quantity || 10).toString());
      setSku(existingProduct.variants?.[0]?.sku || `PLU-${existingProduct.id.slice(0, 3)}`);
      setLowStockAlert("5");

      setWeight("0.25");
      setDimL("20");
      setDimW("15");
      setDimH("15");

      const existingImgs = (
        existingProduct.images?.length
          ? existingProduct.images
          : existingProduct.image
            ? [existingProduct.image]
            : []
      ).filter(Boolean);
      setImages(existingImgs);
      setInStock(existingProduct.inStock);

      setMaterial(existingProduct.material || "100% Cotton Yarn");
      setSizeStr(existingProduct.sizes?.[0] || "Height: 20 cm");
      setSelectedColors(existingProduct.colors || []);
      setCareInstructions("Spot clean with damp cloth");
      setCountryOrigin("Handmade in India");
      setTags(existingProduct.category);

      setPublishStatus(existingProduct.variants?.[0]?.product?.status || "ACTIVE");
      setFeatured(existingProduct.isFeatured || false);
    } else if (preSelectCategoryId) {
      // Find category matching categoryId slug/id
      const matchCat = categories.find(
        (c) => c.slug === preSelectCategoryId || c.id === preSelectCategoryId,
      );
      if (matchCat) {
        setCategoryId(matchCat.id);
      } else {
        setCategoryId(categories[0]?.id || "");
      }
      setSku(`PLU-${Date.now().toString().slice(-4)}`);
    } else {
      setCategoryId(categories[0]?.id || "");
      setSku(`PLU-${Date.now().toString().slice(-4)}`);
    }
  }, [isEditMode, existingProduct, categories, preSelectCategoryId]);

  // Generate slug dynamically on name edit
  useEffect(() => {
    if (!isEditMode) {
      const generated = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      setSlug(generated);
    }
  }, [name, isEditMode]);

  const handleColorToggle = (colorName) => {
    setSelectedColors((prev) =>
      prev.includes(colorName) ? prev.filter((c) => c !== colorName) : [...prev, colorName],
    );
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!name || !price || !categoryId) {
      showError("Please fill out Product Name, Category, and Price.");
      return;
    }

    const payload = {
      name,
      category: categoryId,
      price: parseFloat(price),
      description: shortDesc,
      materials: material,
      dimensions: sizeStr,
      image: images[0] || "",
      images,
      inStock,
      isFeatured: featured,
      quantity: parseInt(stockQuantity) || 10,
      reviewCount: 0,
      color: selectedColors.join(", "),
      size: sizeStr,
    };

    if (isEditMode) {
      const updated = await updateProduct(existingProduct.id, {
        ...payload,
        status: publishStatus,
      });
      if (updated) {
        showSuccess(`Product "${name}" updated successfully!`);
        navigate("/admin/products");
      } else {
        showError("Failed to update product.");
      }
    } else {
      const added = await addProduct(payload);
      if (added) {
        showSuccess(`Product "${name}" created successfully!`);
        navigate("/admin/products");
      } else {
        showError("Failed to add product.");
      }
    }
  };

  // Helper matching category name
  const currentCategoryName =
    categories.find((c) => c.id === categoryId)?.name || "Select Category";

  return (
    <div className="w-full max-w-7xl mx-auto px-6 md:px-8 py-10 space-y-8 text-left bg-bg-warm/10">
      {/* Navigation Headers */}
      <div className="flex items-center gap-3 border-b pb-6 dark:border-dark-border">
        <button
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-full border border-light-border dark:border-dark-border hover:bg-bg-soft text-light-text-muted hover:text-light-text-main cursor-pointer bg-bg-warm dark:bg-dark-surface"
        >
          <FiArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-2xl font-serif font-semibold text-light-text-main flex items-center gap-2">
            {isEditMode ? "Edit Product" : "Add New Product"}{" "}
            <span className="text-primary text-xl">❤️</span>
          </h1>
          <p className="text-[10px] text-light-text-muted font-semibold mt-1">
            Configure pricing, details, and inventory properties.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleFormSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* Left Column: Information, Pricing, Shipping */}
        <div className="lg:col-span-8 space-y-8">
          {/* Card: Basic Information */}
          <div className="p-6 border border-light-border bg-bg-soft/40 rounded-3xl space-y-6 shadow-xs dark:bg-dark-surface dark:border-dark-border">
            <h3 className="text-sm font-bold uppercase tracking-wider text-light-text-main border-b pb-3 dark:border-dark-border">
              Basic Information
            </h3>

            <Input
              label="Product Name *"
              placeholder="Product name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Slug (URL) *"
                placeholder="product-slug-url"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                required
                disabled={isEditMode}
              />

              <div className="space-y-1.5">
                <label className="text-xs uppercase font-bold text-light-text-muted block">
                  Category *
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full min-h-11 text-base md:text-xs bg-bg-warm dark:bg-dark-bg text-light-text-main border border-light-border dark:border-dark-border rounded-xl py-2.5 px-3 focus:outline-none"
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <Input
              label="Short Description *"
              placeholder="A short summary of the product to show on lists..."
              value={shortDesc}
              onChange={(e) => setShortDesc(e.target.value)}
              required
            />

            <div className="space-y-1.5">
              <label className="text-xs uppercase font-bold text-light-text-muted block">
                Detailed Description
              </label>
              <textarea
                rows={5}
                placeholder="Explain stitch qualities, velvet feel, dimensions, etc..."
                value={detailedDesc}
                onChange={(e) => setDetailedDesc(e.target.value)}
                className="w-full text-base md:text-xs border border-light-border dark:border-dark-border bg-bg-warm dark:bg-dark-bg text-light-text-main rounded-xl p-3 focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          {/* Card: Pricing & Inventory */}
          <div className="p-6 border border-light-border bg-bg-soft/40 rounded-3xl space-y-6 shadow-xs dark:bg-dark-surface dark:border-dark-border">
            <h3 className="text-sm font-bold uppercase tracking-wider text-light-text-main border-b pb-3 dark:border-dark-border">
              Pricing & Inventory
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <Input
                label="Price (₹) *"
                type="number"
                step="0.01"
                placeholder="28.00"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
              <Input
                label="Compare at Price (₹)"
                type="number"
                step="0.01"
                placeholder="35.00"
                value={comparePrice}
                onChange={(e) => setComparePrice(e.target.value)}
              />
              <Input
                label="Cost Price (₹)"
                type="number"
                step="0.01"
                placeholder="15.00"
                value={costPrice}
                onChange={(e) => setCostPrice(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <Input
                label="Stock Quantity *"
                type="number"
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value)}
                required
              />
              <Input
                label="SKU (Stock Keeping Unit) *"
                placeholder="SUN-001"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                required
              />
              <Input
                label="Low Stock Alert limit"
                type="number"
                value={lowStockAlert}
                onChange={(e) => setLowStockAlert(e.target.value)}
              />
            </div>
          </div>

          {/* Card: Shipping Information */}
          <div className="p-6 border border-light-border bg-bg-soft/40 rounded-3xl space-y-6 shadow-xs dark:bg-dark-surface dark:border-dark-border">
            <h3 className="text-sm font-bold uppercase tracking-wider text-light-text-main border-b pb-3 dark:border-dark-border">
              Shipping Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
              <Input
                label="Weight (kg)"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
              />
              <Input label="Length (cm)" value={dimL} onChange={(e) => setDimL(e.target.value)} />
              <Input label="Width (cm)" value={dimW} onChange={(e) => setDimW(e.target.value)} />
              <Input label="Height (cm)" value={dimH} onChange={(e) => setDimH(e.target.value)} />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs uppercase font-bold text-light-text-muted block">
                Shipping Class
              </label>
              <select
                value={shippingClass}
                onChange={(e) => setShippingClass(e.target.value)}
                className="w-full min-h-11 text-base md:text-xs bg-bg-warm dark:bg-dark-bg text-light-text-main border border-light-border dark:border-dark-border rounded-xl py-2.5 px-3 focus:outline-none"
              >
                <option value="standard">Standard Cozy Mailer</option>
                <option value="custom-box">Heavy Boxed Delivery</option>
              </select>
            </div>
          </div>
        </div>

        {/* Right Column: Images, Status and Details */}
        <div className="lg:col-span-4 space-y-8">
          {/* Card: Product Images (up to 6 photos for customer slider) */}
          <div className="p-6 border border-light-border bg-bg-soft/40 rounded-3xl space-y-4 shadow-xs dark:bg-dark-surface dark:border-dark-border">
            <div className="flex items-center justify-between border-b pb-3 dark:border-dark-border">
              <h3 className="text-sm font-bold uppercase tracking-wider text-light-text-main">
                Product Images ({images.length}/{MAX_PRODUCT_IMAGES})
              </h3>
              <span className="text-[11px] font-semibold text-primary">Recommended: 5+</span>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {images.map((imgUrl, idx) => (
                  <div
                    key={`${imgUrl}-${idx}`}
                    className="relative aspect-square rounded-2xl overflow-hidden border border-light-border dark:border-dark-border bg-bg-soft group"
                  >
                    <img src={imgUrl} alt={`Product ${idx + 1}`} className="w-full h-full object-cover" />
                    {idx === 0 && (
                      <span className="absolute top-1.5 left-1.5 rounded-full bg-cherry px-2 py-0.5 text-[10px] font-bold text-ivory">
                        Cover
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="absolute top-1 right-1 min-w-11 min-h-11 rounded-full bg-walnut/85 text-ivory flex items-center justify-center cursor-pointer"
                      aria-label={`Remove photo ${idx + 1}`}
                    >
                      <FiX size={14} />
                    </button>
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => handleMoveImage(idx, 0)}
                        className="absolute bottom-1 left-1 right-1 py-1.5 rounded-lg bg-bg-warm/90 dark:bg-dark-bg/90 text-[10px] font-bold text-light-text-main opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 transition-opacity cursor-pointer"
                      >
                        Set Cover
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {images.length < MAX_PRODUCT_IMAGES && (
              <label
                htmlFor="product-image-upload"
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleFiles(e.dataTransfer.files);
                }}
                className={cn(
                  "flex flex-col items-center justify-center gap-2 py-7 rounded-2xl border-2 border-dashed cursor-pointer transition-colors text-center px-4",
                  isDragging
                    ? "border-primary bg-blush/40 dark:bg-dark-surface-hover"
                    : "border-light-border bg-bg-warm/40 dark:bg-dark-bg/40",
                  isUploading && "pointer-events-none opacity-70",
                )}
              >
                {isUploading ? (
                  <>
                    <LoadingSpinner size="md" />
                    <span className="text-xs text-light-text-muted">Uploading photos...</span>
                  </>
                ) : (
                  <>
                    <FiUploadCloud className="w-6 h-6 text-primary" />
                    <span className="text-xs font-semibold text-light-text-main">
                      {images.length === 0
                        ? "Drag 5–6 photos here, or click to select multiple"
                        : `Add more photos (${MAX_PRODUCT_IMAGES - images.length} remaining)`}
                    </span>
                    <span className="text-[11px] text-light-text-muted">
                      Select multiple JPG, PNG, or WEBP files (up to 5MB each)
                    </span>
                  </>
                )}
                <input
                  id="product-image-upload"
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    handleFiles(e.target.files);
                    e.target.value = "";
                  }}
                  disabled={isUploading}
                />
              </label>
            )}

            <details className="text-xs">
              <summary className="min-h-11 inline-flex items-center cursor-pointer text-light-text-muted font-semibold select-none">
                Or paste an image URL instead
              </summary>
              <div className="pt-3 flex gap-2 items-end">
                <div className="flex-1">
                  <Input
                    label="Image URL"
                    placeholder="https://..."
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    iconLeft={<FiImage />}
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddImageUrl}
                  disabled={!imageUrlInput.trim() || images.length >= MAX_PRODUCT_IMAGES}
                >
                  Add
                </Button>
              </div>
            </details>
          </div>

          {/* Card: Product Status (Available / Unavailable) */}
          <div className="p-6 border border-light-border bg-bg-soft/40 rounded-3xl space-y-4 shadow-xs dark:bg-dark-surface dark:border-dark-border">
            <h3 className="text-sm font-bold uppercase tracking-wider text-light-text-main border-b pb-3 dark:border-dark-border">
              Product Status
            </h3>
            <div className="flex gap-2">
              {[true, false].map((opt) => (
                <button
                  key={opt.toString()}
                  type="button"
                  onClick={() => setInStock(opt)}
                  className={`flex-1 min-h-11 py-2.5 text-xs font-bold rounded-xl border cursor-pointer select-none transition-all ${
                    inStock === opt
                      ? "bg-cherry border-cherry text-ivory"
                      : "bg-bg-warm dark:bg-dark-bg border-light-border dark:border-dark-border text-light-text-muted hover:bg-bg-soft/40"
                  }`}
                >
                  {opt ? "Available" : "Unavailable"}
                </button>
              ))}
            </div>
          </div>

          {/* Card: Product Specifications details */}
          <div className="p-6 border border-light-border bg-bg-soft/40 rounded-3xl space-y-5 shadow-xs dark:bg-dark-surface dark:border-dark-border">
            <h3 className="text-sm font-bold uppercase tracking-wider text-light-text-main border-b pb-3 dark:border-dark-border">
              Product Details
            </h3>

            <Input
              label="Material"
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
            />
            <Input
              label="Size Dimensions"
              value={sizeStr}
              onChange={(e) => setSizeStr(e.target.value)}
            />

            {/* Yarn color dot filters selection */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-light-text-muted block">
                Accent Colors
              </span>
              <div className="flex flex-wrap gap-2">
                {Object.keys(YARN_COLORS)
                  .filter((k) => k !== "default")
                  .map((cName) => {
                    const active = selectedColors.includes(cName);
                    return (
                      <button
                        key={cName}
                        type="button"
                        onClick={() => handleColorToggle(cName)}
                        className={cn(
                          "min-w-11 min-h-11 rounded-full border flex items-center justify-center cursor-pointer transition-all shadow-xs relative hover:scale-105",
                          active ? "border-primary scale-105 shadow-sm" : "border-light-border",
                        )}
                        style={{ backgroundColor: YARN_COLORS[cName] }}
                        title={cName}
                        aria-label={`Toggle ${cName}`}
                      >
                        {active && <span className="w-2 h-2 rounded-full bg-light-text-main" />}
                      </button>
                    );
                  })}
              </div>
            </div>

            <Input
              label="Care Instructions"
              value={careInstructions}
              onChange={(e) => setCareInstructions(e.target.value)}
            />
            <Input
              label="Country of Origin"
              value={countryOrigin}
              onChange={(e) => setCountryOrigin(e.target.value)}
            />
            <Input
              label="Tags (comma-separated)"
              placeholder="sunflower, plants, crochet"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
            />
          </div>

          {/* Card: Publishing block */}
          <div className="p-6 border border-light-border bg-bg-soft/40 rounded-3xl space-y-5 shadow-xs dark:bg-dark-surface dark:border-dark-border">
            <h3 className="text-sm font-bold uppercase tracking-wider text-light-text-main border-b pb-3 dark:border-dark-border">
              Publishing
            </h3>

            <div className="space-y-1.5">
              <label className="text-xs uppercase font-bold text-light-text-muted block">
                Status
              </label>
              <select
                value={publishStatus}
                onChange={(e) => setPublishStatus(e.target.value)}
                className="w-full min-h-11 text-base md:text-xs bg-bg-warm dark:bg-dark-bg text-light-text-main border border-light-border dark:border-dark-border rounded-xl py-2.5 px-3 focus:outline-none"
              >
                <option value="ACTIVE">Published</option>
                <option value="DRAFT">Draft</option>
              </select>
            </div>

            <div className="flex items-center justify-between py-1 text-xs font-semibold text-light-text-muted">
              <span>Featured Product</span>
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="rounded border-light-border text-primary focus:ring-primary w-4 h-4 cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs uppercase font-bold text-light-text-muted block">
                Publish Date
              </label>
              <input
                type="datetime-local"
                value={publishDate}
                onChange={(e) => setPublishDate(e.target.value)}
                className="w-full min-h-11 text-base md:text-xs border border-light-border dark:border-dark-border rounded-xl p-2.5 bg-bg-warm dark:bg-dark-bg text-light-text-main focus:outline-none"
              />
            </div>
          </div>

          {/* Card: Preview customer card */}
          <div className="p-6 border border-light-border bg-bg-soft/40 rounded-3xl space-y-4 shadow-xs dark:bg-dark-surface dark:border-dark-border">
            <h3 className="text-xs font-bold uppercase tracking-wider text-light-text-muted border-b pb-3 dark:border-dark-border">
              Product Summary Preview
            </h3>
            <div className="border border-light-border dark:border-dark-border rounded-[2rem] overflow-hidden bg-bg-warm/40 dark:bg-dark-bg/40 pb-4 text-left">
              <div className="relative aspect-square w-full bg-blush knit dark:bg-dark-surface-hover overflow-hidden">
                {images[0] ? (
                  <img src={images[0]} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full grid place-items-center text-4xl font-serif font-semibold text-primary/60">
                    {(name || "?").slice(0, 1).toUpperCase()}
                  </div>
                )}
                <span className="absolute top-3 right-3 bg-bg-warm/95 dark:bg-dark-bg/90 w-8 h-8 rounded-full flex items-center justify-center text-primary shadow-sm">
                  ★
                </span>
              </div>
              <div className="p-4 space-y-1.5">
                <span className="text-[10px] font-bold text-primary uppercase tracking-widest">
                  {currentCategoryName}
                </span>
                <h4 className="text-sm font-serif font-semibold text-light-text-main line-clamp-1">
                  {name || "Product name"}
                </h4>
                <div className="flex justify-between items-baseline pt-2">
                  <span className="text-base font-serif font-semibold text-light-text-main">
                    {price ? formatPrice(parseFloat(price)) : "Price not set"}
                  </span>
                  <span className="text-[10px] font-bold uppercase text-cherry dark:text-[#f27a8b]">
                    {inStock ? "In Stock" : "Sold Out"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions block */}
        <div className="lg:col-span-12 flex justify-end gap-3 pt-6 border-t dark:border-dark-border">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="min-h-11 px-6 py-2.5 rounded-full border border-light-border dark:border-dark-border text-xs font-bold uppercase tracking-wider text-light-text-main hover:bg-bg-soft/40 cursor-pointer bg-bg-warm dark:bg-dark-surface"
          >
            Cancel
          </button>
          <Button
            type="submit"
            variant="primary"
            iconLeft={<FiSave />}
            className="bg-primary hover:bg-primary-hover border-primary rounded-full text-xs font-bold uppercase tracking-wider px-8 py-2.5 shadow-sm"
          >
            {isEditMode ? "Save Changes" : "Create Product"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default AdminAddProductPage;
