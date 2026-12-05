import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useProducts, useNotification } from "../../hooks";
import { UploadService } from "../../services";
import { Button, Input } from "../../components";
import { FiImage, FiArrowLeft, FiSave, FiUploadCloud, FiX } from "react-icons/fi";
import { cn } from "../../utils/cn";

export const AdminAddCategoryPage = () => {
  const { addCategory } = useProducts();
  const { showSuccess, showError } = useNotification();
  const navigate = useNavigate();

  // Form Fields
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [displayOrder, setDisplayOrder] = useState(1);
  const [status, setStatus] = useState("ACTIVE"); // ACTIVE / INACTIVE
  const [showInMenu, setShowInMenu] = useState(true);
  const [featured, setFeatured] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleImageFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith("image/"));
    if (files.length === 0) {
      showError("Choose an image file to upload.");
      return;
    }
    setIsUploading(true);
    try {
      const uploaded = await UploadService.uploadImages([files[0]]);
      if (uploaded?.[0]?.imageUrl) {
        setImage(uploaded[0].imageUrl);
        showSuccess("Category image uploaded.");
      }
    } catch (err) {
      showError(err.message || "Image upload failed.");
    } finally {
      setIsUploading(false);
    }
  };

  // Auto populate slug on Name change
  useEffect(() => {
    const generated = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    setSlug(generated);
  }, [name]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !image) {
      showError("Please fill out Category Name and Image URL.");
      return;
    }

    const payload = {
      name,
      slug,
      description,
      image,
      displayOrder: parseInt(displayOrder) || 1,
      status,
      showInMenu,
      featured,
    };

    const newCat = await addCategory(payload);
    if (newCat) {
      showSuccess(`Category "${name}" created successfully!`);
      navigate("/admin/categories");
    } else {
      showError("Failed to create category. Ensure URL slug is unique.");
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-6 md:px-8 py-10 space-y-8 text-left bg-bg-warm/10">
      {/* Title & Navigation */}
      <div className="flex items-center gap-3 border-b pb-6 dark:border-dark-border">
        <Link
          to="/admin/categories"
          aria-label="Back to categories"
          className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-full border border-light-border dark:border-dark-border hover:bg-bg-soft text-light-text-muted hover:text-light-text-main cursor-pointer bg-bg-warm dark:bg-dark-surface"
        >
          <FiArrowLeft size={16} />
        </Link>
        <div>
          <h1 className="text-2xl font-serif font-semibold text-light-text-main flex items-center gap-2">
            Add Category <span className="text-primary text-xl">❤️</span>
          </h1>
          <p className="text-[10px] text-light-text-muted font-semibold mt-1">
            Create a new collection for your store products.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: General Category Details */}
        <div className="lg:col-span-8 space-y-6">
          <div className="p-6 border border-light-border bg-bg-soft/40 rounded-3xl space-y-6 shadow-xs dark:bg-dark-surface dark:border-dark-border">
            <h3 className="text-sm font-bold uppercase tracking-wider text-light-text-main border-b pb-3 dark:border-dark-border">
              Category Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Category Name *"
                placeholder="e.g. Plushies"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <Input
                label="Slug (URL) *"
                placeholder="category-url"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                required
              />
            </div>

            <Input
              label="Description"
              type="textarea"
              rows={4}
              placeholder="Describe the collection's target design goals..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            {/* Drag-and-drop uploader + URL fallback */}
            <div className="space-y-3">
              {image ? (
                <div className="relative aspect-[4/3] max-w-xs rounded-2xl overflow-hidden border border-light-border bg-bg-soft group">
                  <img src={image} alt="Category preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setImage("")}
                    className="absolute top-2 right-2 min-w-11 min-h-11 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    aria-label="Remove image"
                  >
                    <FiX />
                  </button>
                </div>
              ) : (
                <label
                  htmlFor="category-image-upload"
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    handleImageFiles(e.dataTransfer.files);
                  }}
                  className={cn(
                    "flex flex-col items-center justify-center gap-2 py-8 rounded-2xl border-2 border-dashed cursor-pointer transition-colors text-center px-4",
                    isDragging
                      ? "border-primary bg-blush/40 dark:bg-dark-surface-hover"
                      : "border-light-border bg-bg-warm/40 dark:bg-dark-bg/40",
                    isUploading && "pointer-events-none opacity-70",
                  )}
                >
                  <FiUploadCloud size={26} className="text-primary" />
                  <span className="text-xs font-bold text-light-text-main">
                    {isUploading ? "Uploading..." : "Drop category photo here or click to browse"}
                  </span>
                  <span className="text-[10px] text-light-text-muted">PNG, JPG, or WEBP</span>
                </label>
              )}
              <input
                id="category-image-upload"
                type="file"
                accept="image/*"
                onChange={(e) => handleImageFiles(e.target.files)}
                className="hidden"
              />
              <Input
                label="Category Image URL *"
                placeholder="Paste direct image link or upload above..."
                value={image}
                onChange={(e) => setImage(e.target.value)}
                iconLeft={<FiImage />}
                required
              />
            </div>
          </div>
        </div>

        {/* Right Side: Category configurations and Preview */}
        <div className="lg:col-span-4 space-y-6">
          {/* Card: Settings */}
          <div className="p-6 border border-light-border bg-bg-soft/40 rounded-3xl space-y-5 shadow-xs dark:bg-dark-surface dark:border-dark-border">
            <h3 className="text-sm font-bold uppercase tracking-wider text-light-text-main border-b pb-3 dark:border-dark-border">
              Category Settings
            </h3>

            <Input
              label="Display Order *"
              type="number"
              min="1"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(e.target.value)}
              required
            />

            {/* Status ACTIVE / INACTIVE */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-light-text-main block">
                Status *
              </span>
              <div className="flex gap-2">
                {["ACTIVE", "INACTIVE"].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatus(st)}
                    className={`flex-1 min-h-11 py-2 text-xs font-bold rounded-xl border cursor-pointer select-none transition-all ${
                      status === st
                        ? "bg-primary border-primary text-[#fbf6ee]"
                        : "bg-bg-warm dark:bg-dark-bg border-light-border dark:border-dark-border text-light-text-muted hover:bg-bg-soft/40"
                    }`}
                  >
                    {st === "ACTIVE" ? "Active" : "Inactive"}
                  </button>
                ))}
              </div>
            </div>

            {/* Show In Menu Yes/No */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-light-text-main block">
                Show in Menu
              </span>
              <div className="flex gap-2">
                {[true, false].map((opt) => (
                  <button
                    key={opt.toString()}
                    type="button"
                    onClick={() => setShowInMenu(opt)}
                    className={`flex-1 min-h-11 py-2 text-xs font-bold rounded-xl border cursor-pointer select-none transition-all ${
                      showInMenu === opt
                        ? "bg-primary border-primary text-[#fbf6ee]"
                        : "bg-bg-warm dark:bg-dark-bg border-light-border dark:border-dark-border text-light-text-muted hover:bg-bg-soft/40"
                    }`}
                  >
                    {opt ? "Yes" : "No"}
                  </button>
                ))}
              </div>
            </div>

            {/* Featured category Yes/No */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-light-text-main block">
                Featured Category
              </span>
              <div className="flex gap-2">
                {[true, false].map((opt) => (
                  <button
                    key={opt.toString()}
                    type="button"
                    onClick={() => setFeatured(opt)}
                    className={`flex-1 min-h-11 py-2 text-xs font-bold rounded-xl border cursor-pointer select-none transition-all ${
                      featured === opt
                        ? "bg-primary border-primary text-[#fbf6ee]"
                        : "bg-bg-warm dark:bg-dark-bg border-light-border dark:border-dark-border text-light-text-muted hover:bg-bg-soft/40"
                    }`}
                  >
                    {opt ? "Yes" : "No"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Card: Customer Side Preview */}
          <div className="p-6 border border-light-border bg-bg-soft/40 rounded-3xl space-y-4 shadow-xs dark:bg-dark-surface dark:border-dark-border text-center">
            <h3 className="text-xs font-bold uppercase tracking-wider text-light-text-muted border-b pb-3 dark:border-dark-border text-left">
              Preview (Customer Side)
            </h3>
            <div className="flex flex-col items-center gap-3 py-4">
              <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-primary/20 p-1 shadow-sm">
                {image ? (
                  <img
                    src={image}
                    alt="Category Preview"
                    className="w-full h-full object-cover rounded-full bg-bg-soft"
                  />
                ) : (
                  <span className="w-full h-full grid place-items-center bg-bg-soft text-2xl font-bold text-primary">
                    {(name || "?").slice(0, 1).toUpperCase()}
                  </span>
                )}
              </div>
              <div>
                <h4 className="font-serif font-semibold text-sm text-light-text-main">
                  {name || "Category Name"}
                </h4>
                <span className="text-[9px] uppercase tracking-widest text-light-text-muted font-bold mt-0.5 block">
                  Shop Now →
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Form Actions Footer block */}
        <div className="lg:col-span-12 flex justify-end gap-3 pt-6 border-t dark:border-dark-border">
          <Link to="/admin/categories">
            <Button
              variant="outline"
              className="rounded-full text-xs font-bold uppercase tracking-wider px-6 py-2.5"
            >
              Cancel
            </Button>
          </Link>
          <Button
            type="submit"
            variant="primary"
            iconLeft={<FiSave />}
            className="bg-primary hover:bg-primary-hover border-primary rounded-full text-xs font-bold uppercase tracking-wider px-8 py-2.5 shadow-sm"
          >
            Create Category
          </Button>
        </div>
      </form>
    </div>
  );
};

export default AdminAddCategoryPage;
