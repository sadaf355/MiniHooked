import React, { useState, useRef, useEffect } from "react";
import { usePageTitle } from "../hooks/usePageTitle";
import { useNavigate } from "react-router-dom";
import { useAuth, useCustomer, useNotification, useSettings } from "../hooks";
import { Button, PageBanner, Input, Dropdown } from "../components";
import { FiInfo, FiInstagram, FiUploadCloud, FiX, FiRotateCw } from "react-icons/fi";
import { instagramDmUrl, copyInstagramInquiry } from "../utils/formatters";
import { UploadService } from "../services";
import { cn } from "../utils/cn";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_LONG_SIDE_PX = 2000;

async function resizeImageIfNeeded(file) {
  let bitmap = null;
  let objectUrl = "";
  try {
    if (typeof createImageBitmap === "function") {
      bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    }
  } catch {
    bitmap = null;
  }

  let width = bitmap?.width || 0;
  let height = bitmap?.height || 0;
  let imgEl = null;

  if (!bitmap) {
    try {
      objectUrl = URL.createObjectURL(file);
      imgEl = await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = objectUrl;
      });
      width = imgEl.naturalWidth;
      height = imgEl.naturalHeight;
    } catch {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      return file;
    }
  }

  const longSide = Math.max(width, height);
  if (!longSide || longSide <= MAX_LONG_SIDE_PX) {
    bitmap?.close?.();
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    return file;
  }

  const scale = MAX_LONG_SIDE_PX / longSide;
  const targetWidth = Math.round(width * scale);
  const targetHeight = Math.round(height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap?.close?.();
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    return file;
  }

  ctx.drawImage(bitmap || imgEl, 0, 0, targetWidth, targetHeight);
  bitmap?.close?.();
  if (objectUrl) URL.revokeObjectURL(objectUrl);

  const outputMime =
    file.type === "image/webp" ? "image/webp" : file.type === "image/png" ? "image/png" : "image/jpeg";

  let blob = await new Promise((resolve) => canvas.toBlob(resolve, outputMime, 0.85));
  if (outputMime === "image/png" && blob && blob.size > MAX_IMAGE_BYTES) {
    blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  }
  if (!blob) return file;

  const finalType = blob.type || outputMime;
  const ext = finalType === "image/webp" ? "webp" : finalType === "image/png" ? "png" : "jpg";
  const baseName = (file.name || "reference").replace(/\.[^.]+$/, "");
  return new File([blob], `${baseName}.${ext}`, { type: finalType });
}

export const CustomOrderPage = () => {
  usePageTitle("Custom orders");
  const { user, isAuthenticated } = useAuth();
  const { addCustomOrder } = useCustomer();
  const { showSuccess, showError } = useNotification();
  const { settings } = useSettings();
  const igDmUrl = instagramDmUrl(settings?.instagram);
  const navigate = useNavigate();

  // Form states
  const [productType, setProductType] = useState("amigurumi");
  const [description, setDescription] = useState("");
  const [colors, setColors] = useState("");
  const [budget, setBudget] = useState("");
  const [deadline, setDeadline] = useState("");
  const [referenceUrl, setReferenceUrl] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [uploadStatus, setUploadStatus] = useState("idle");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);
  const uploadSeqRef = useRef(0);
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user?.name && !name) setName(user.name);
    if (user?.email && !email) setEmail(user.email);
  }, [user, name, email]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleRemoveImage = () => {
    uploadSeqRef.current += 1;
    setSelectedFile(null);
    setPreviewUrl("");
    setReferenceUrl("");
    setUploadStatus("idle");
    setUploadProgress(0);
    setUploadError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const startUpload = async (file) => {
    const seq = ++uploadSeqRef.current;
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setReferenceUrl("");
    setUploadStatus("uploading");
    setUploadProgress(0);
    setUploadError("");

    try {
      const preparedFile = await resizeImageIfNeeded(file);
      if (uploadSeqRef.current !== seq) return;
      const url = await UploadService.uploadCustomOrderImage(preparedFile, (pct) => {
        if (uploadSeqRef.current === seq) setUploadProgress(pct);
      });
      if (uploadSeqRef.current !== seq) return;
      setReferenceUrl(url);
      setUploadProgress(100);
      setUploadStatus("uploaded");
    } catch (err) {
      if (uploadSeqRef.current !== seq) return;
      setUploadStatus("error");
      setUploadError(err.message || "Could not upload image. Please try again.");
    }
  };

  const handleFilesSelected = (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    if (files.length > 1) {
      setUploadError("Only 1 reference photo can be uploaded.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const file = files[0];
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setUploadError("Only JPG, PNG, or WebP images are allowed.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setUploadError("Image must be 5 MB or smaller.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    startUpload(file);
  };

  const handleCustomOrderSubmit = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      showError("Please sign in to submit a custom order request.");
      navigate("/login", { state: { from: "/custom-order" } });
      return;
    }

    if (!name || !email || !description || !budget || !deadline) {
      showError("Please complete all required fields.");
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await addCustomOrder({
        userId: user?.id || null,
        name,
        email,
        productType,
        description,
        yarnColors: colors ? colors.split(",").map((c) => c.trim()) : [],
        budget: parseFloat(budget),
        deadline,
        referenceImage: referenceUrl || null,
      });

      if (!created) {
        showError("Could not submit your custom order request. Please try again.");
        return;
      }

      showSuccess("Custom order inquiry sent! We will review and quote within 48h.");
      setDescription("");
      setColors("");
      setBudget("");
      setDeadline("");
      handleRemoveImage();
      navigate("/customer/dashboard");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="site-container py-8 md:py-12 space-y-8">
      <PageBanner
        align="center"
        breadcrumbs={[{ label: "Custom Crochet Request", path: "/custom-order" }]}
        eyebrow="Made-to-order design studio"
        title="Custom"
        accent="crochet orders"
        subtitle="Share your colours, size or idea and we'll craft it by hand."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start text-left">
        {/* Left Column: Workflow Explanation */}
        <div className="lg:col-span-1 border-2 border-dashed border-cherry/33 bg-cream p-6 md:p-8 rounded-[26px] space-y-6 dark:bg-dark-surface dark:border-dark-border">
          <h3 className="font-serif font-bold text-[22px] text-light-text-main">
            Custom Stitch Workflow
          </h3>

          <ol className="space-y-4 text-xs font-semibold uppercase tracking-wider text-light-text-muted list-decimal list-inside leading-relaxed">
            <li className="text-light-text-main font-bold">
              <span className="font-sans normal-case text-sm text-light-text-muted font-normal block pl-5 mt-1">
                Submit details below including yarn color combinations, reference images, and
                delivery targets.
              </span>
            </li>
            <li className="text-light-text-main font-bold">
              <span className="font-sans normal-case text-sm text-light-text-muted font-normal block pl-5 mt-1">
                We review sizing and materials to issue a custom price quote in your inbox
                within 48 hours.
              </span>
            </li>
            <li className="text-light-text-main font-bold">
              <span className="font-sans normal-case text-sm text-light-text-muted font-normal block pl-5 mt-1">
                Once payment is confirmed, we pick the premium cotton threads and begin crocheting
                step-by-step.
              </span>
            </li>
            <li className="text-light-text-main font-bold">
              <span className="font-sans normal-case text-sm text-light-text-muted font-normal block pl-5 mt-1">
                We send work-in-progress photos for approval, wrap in custom papers, and ship to
                your doorstep!
              </span>
            </li>
          </ol>

          <div className="p-4 border-2 border-dashed border-cherry/30 rounded-[16px] bg-ivory/70 dark:bg-dark-bg/50 flex items-start gap-2.5 text-xs text-light-text-muted dark:border-dark-border">
            <FiInfo size={16} className="text-cherry dark:text-[#f27a8b] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Standard lead time is <strong>1 to 3 weeks</strong>. Larger giant plushies or themed
              wedding bouquets may require sourcing specialty yarns.
            </p>
          </div>
          {igDmUrl && (
            <a
              href={igDmUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                copyInstagramInquiry(
                  `Hi! I'd like to ask about a custom crochet order (${productType}).`,
                  showSuccess,
                )
              }
              className="inline-flex items-center justify-center gap-2 w-full rounded-full border-2 border-walnut dark:border-dark-border text-light-text-main hover:bg-walnut hover:text-ivory px-5 min-h-11 text-sm font-bold transition-colors"
            >
              <FiInstagram size={16} />
              <span>Message us on Instagram</span>
            </a>
          )}
        </div>

        {/* Right Column: Inquiry Form */}
        <div className="lg:col-span-2 p-4 sm:p-6 md:p-8 border-2 border-dashed border-cherry/33 rounded-[26px] bg-cream dark:bg-dark-surface dark:border-dark-border">
          <form onSubmit={handleCustomOrderSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Your Full Name"
                autoComplete="name"
                placeholder="Your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                label="Email Coordinates"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Dropdown
                label="Product Category"
                options={[
                  { value: "amigurumi", label: "Amigurumi / Animal Plushie" },
                  { value: "flowers-bouquets", label: "Flowers & Bouquets" },
                  { value: "keychains", label: "Crochet Keychain" },
                  { value: "bag-charms", label: "Bag Charm" },
                  { value: "phone-charms", label: "Phone Charm" },
                  { value: "bags", label: "Crochet Bag / Tote" },
                  { value: "wearables", label: "Wearables (Hats, Scarves, Clips)" },
                  { value: "miscellaneous", label: "Miscellaneous / Custom Piece" },
                ]}
                value={productType}
                onChange={setProductType}
              />

              <Input
                label="Target Budget (₹)"
                type="number"
                inputMode="numeric"
                placeholder="e.g. 500"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                required
              />
            </div>

            <Input
              label="Target Deadline / Date"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              required
            />

            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-light-text-muted block">
                Reference Photo
              </span>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleFilesSelected(e.dataTransfer?.files);
                }}
                className="space-y-3"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleFilesSelected(e.target.files)}
                  className="sr-only"
                  aria-label="Add a reference photo (optional)"
                />

                {!previewUrl ? (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={cn(
                      "w-full min-h-[120px] rounded-[20px] border-2 border-dashed px-4 py-6 flex flex-col items-center justify-center gap-1.5 text-center transition-colors cursor-pointer focus-visible:outline-3 focus-visible:outline-cherry focus-visible:outline-offset-3",
                      isDragging
                        ? "border-cherry bg-blush-soft/70 dark:bg-dark-bg"
                        : "border-cherry/33 dark:border-dark-border bg-ivory/70 hover:bg-blush-soft/40 dark:bg-dark-bg/50 dark:hover:bg-dark-bg",
                    )}
                  >
                    <FiUploadCloud size={26} className="text-cherry dark:text-[#f27a8b]" />
                    <span className="text-sm font-bold text-light-text-main">
                      Add a reference photo (optional)
                    </span>
                    <span className="text-xs text-light-text-muted">
                      JPG, PNG or WebP, up to 5 MB
                    </span>
                  </button>
                ) : (
                  <div className="rounded-[20px] border-2 border-dashed border-cherry/33 dark:border-dark-border bg-ivory/70 dark:bg-dark-bg/50 p-3 sm:p-4 flex flex-wrap items-center gap-3">
                    <img
                      src={previewUrl}
                      alt="Selected reference preview"
                      className="w-20 h-20 rounded-[14px] object-cover border-2 border-dashed border-cherry/33 dark:border-dark-border shrink-0"
                    />
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <p className="text-sm font-bold text-light-text-main truncate">
                        {selectedFile?.name || "Reference photo"}
                      </p>
                      {uploadStatus === "uploading" && (
                        <div className="space-y-1">
                          <div className="h-2 w-full rounded-full bg-oat dark:bg-dark-surface overflow-hidden">
                            <div
                              className="h-full bg-cherry transition-all duration-200"
                              style={{ width: `${Math.max(uploadProgress, 8)}%` }}
                            />
                          </div>
                          <p className="text-xs font-semibold text-light-text-muted">
                            Uploading… {uploadProgress}%
                          </p>
                        </div>
                      )}
                      {uploadStatus === "uploaded" && (
                        <p className="text-xs font-bold text-walnut dark:text-dark-text-main">
                          Uploaded and attached
                        </p>
                      )}
                      {uploadStatus === "error" && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => selectedFile && startUpload(selectedFile)}
                            className="inline-flex items-center gap-1.5 min-h-11 px-4 rounded-full bg-cherry hover:bg-cherry-deep text-ivory text-xs font-bold transition-colors cursor-pointer"
                          >
                            <FiRotateCw size={13} />
                            <span>Retry</span>
                          </button>
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      aria-label="Remove image"
                      className="min-w-11 min-h-11 inline-flex items-center justify-center rounded-full border-2 border-walnut/20 dark:border-dark-border text-light-text-main hover:bg-cherry hover:text-ivory hover:border-cherry transition-colors cursor-pointer shrink-0"
                    >
                      <FiX size={18} />
                    </button>
                  </div>
                )}

                {uploadError && (
                  <p role="alert" className="text-xs font-bold text-cherry dark:text-[#f27a8b]">
                    {uploadError}
                  </p>
                )}
              </div>
            </div>

            <Input
              label="Color scheme selection (comma separated)"
              placeholder="e.g. Blush Pink, Cherry Red, Ivory"
              value={colors}
              onChange={(e) => setColors(e.target.value)}
            />

            <Input
              label="Describe details, dimensions, and loops texture"
              type="textarea"
              placeholder="Please describe sizes, facial expressions, collars, or specific wrap ribbons you prefer..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />

            <Button
              type="submit"
              variant="primary"
              fullWidth
              size="lg"
              loading={isSubmitting}
              disabled={isSubmitting || uploadStatus === "uploading"}
            >
              Submit Stitch Request
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};
export default CustomOrderPage;
