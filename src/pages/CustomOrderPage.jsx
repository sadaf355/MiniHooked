import React, { useState } from "react";
import { usePageTitle } from "../hooks/usePageTitle";
import { useNavigate } from "react-router-dom";
import { useAuth, useCustomer, useNotification, useSettings } from "../hooks";
import { Button, PageBanner, Input, Dropdown } from "../components";
import { FiInfo, FiInstagram } from "react-icons/fi";
import { instagramDmUrl } from "../utils/formatters";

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
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");

  const [isSubmitting, setIsSubmitting] = useState(false);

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
      setReferenceUrl("");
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Reference Image URL"
                placeholder="Paste Pinterest or Unsplash URL..."
                value={referenceUrl}
                onChange={(e) => setReferenceUrl(e.target.value)}
              />

              <Input
                label="Target Deadline / Date"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                required
              />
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

            <Button type="submit" variant="primary" fullWidth size="lg" loading={isSubmitting}>
              Submit Stitch Request
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};
export default CustomOrderPage;
