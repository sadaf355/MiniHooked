import React, { useState, useEffect } from "react";
import { Badge, Button, Input } from "../../components";
import { useNotification, useSettings } from "../../hooks";
import { SettingsService, ContactService, UploadService } from "../../services";
import { FiSave, FiPlus, FiTrash2, FiMail } from "react-icons/fi";

const emptyHeroSlide = {
  tag: "",
  title: "",
  scriptTitle: "",
  desc: "",
  primaryBtn: "",
  primaryLink: "",
  secondaryBtn: "",
  secondaryLink: "",
  image: "",
};
const emptyHighlight = { icon: "✨", title: "", desc: "" };
const emptyFaq = { question: "", answer: "" };

export const AdminSettingsPage = () => {
  const { showSuccess, showError } = useNotification();
  const { refreshSettings } = useSettings();

  const [form, setForm] = useState(null);
  const [taxRatePercentInput, setTaxRatePercentInput] = useState("0");
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    SettingsService.getSettings().then((data) => {
      setForm(data || {});
      setTaxRatePercentInput(data?.taxRate ? (data.taxRate * 100).toString() : "0");
      setIsLoading(false);
    });
    ContactService.getMessages().then(setMessages);
  }, []);

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const updateListItem = (field, idx, itemUpdate) => {
    const list = [...(form[field] || [])];
    list[idx] = { ...list[idx], ...itemUpdate };
    update(field, list);
  };

  const addListItem = (field, emptyItem) => update(field, [...(form[field] || []), emptyItem]);
  const removeListItem = (field, idx) =>
    update(
      field,
      (form[field] || []).filter((_, i) => i !== idx),
    );

  const addGalleryImage = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith("image/"));
    if (files.length === 0) return;
    try {
      const uploaded = await UploadService.uploadImages([files[0]]);
      if (uploaded?.[0]?.imageUrl) {
        update("instagramGallery", [...(form.instagramGallery || []), uploaded[0].imageUrl]);
      }
    } catch (err) {
      showError(err.message || "Couldn't upload that image.");
    }
  };

  const addHeroSlideImage = async (idx, fileList) => {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith("image/"));
    if (files.length === 0) return;
    try {
      const uploaded = await UploadService.uploadImages([files[0]]);
      if (uploaded?.[0]?.imageUrl) {
        updateListItem("heroSlides", idx, { image: uploaded[0].imageUrl });
      }
    } catch (err) {
      showError(err.message || "Couldn't upload that image.");
    }
  };

  const addAboutImage = async (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;
    try {
      const uploaded = await UploadService.uploadImages([files[0]]);
      if (uploaded?.[0]?.imageUrl) update("aboutImage", uploaded[0].imageUrl);
    } catch (err) {
      showError(err.message || "Couldn't upload that image.");
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    const payload = {
      ...form,
      taxRate: (parseFloat(taxRatePercentInput) || 0) / 100,
    };
    const res = await SettingsService.updateSettings(payload);
    setIsSaving(false);
    if (res) {
      showSuccess("Settings updated successfully!");
      setForm(res);
      setTaxRatePercentInput(res.taxRate ? (res.taxRate * 100).toString() : "0");
      await refreshSettings();
    } else {
      showError("Failed to update settings. Please try again.");
    }
  };

  const handleMarkRead = async (id) => {
    await ContactService.markAsRead(id);
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, isRead: true } : m)));
  };

  const handleDeleteMessage = async (id) => {
    await ContactService.deleteMessage(id);
    setMessages((prev) => prev.filter((m) => m.id !== id));
  };

  if (isLoading || !form) {
    return (
      <div className="w-full max-w-7xl mx-auto px-6 py-20 text-center text-xs text-light-text-muted">
        Loading settings...
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-6 md:px-8 py-10 space-y-8 text-left bg-bg-warm/10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-6 dark:border-dark-border">
        <div>
          <h1 className="text-3xl font-serif font-semibold text-light-text-main flex items-center gap-2">
            Settings <span className="text-primary text-2xl">❤️</span>
          </h1>
          <p className="text-xs text-light-text-muted mt-1">
            Everything here controls exactly what customers see on your storefront.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        {/* STORE PROFILE */}
        <section className="p-6 md:p-8 border border-light-border bg-bg-soft/40 rounded-[2.5rem] space-y-4 dark:border-dark-border dark:bg-dark-surface text-xs text-light-text-muted shadow-xs">
          <h3 className="font-serif font-semibold text-base text-light-text-main border-b pb-3.5 dark:border-dark-border">
            Store Profile
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Store Name"
              value={form.storeName || ""}
              onChange={(e) => update("storeName", e.target.value)}
              required
            />
            <Input
              label="Tagline"
              value={form.tagline || ""}
              onChange={(e) => update("tagline", e.target.value)}
              placeholder="Handmade with love."
            />
          </div>
        </section>

        {/* CONTACT INFO */}
        <section className="p-6 md:p-8 border border-light-border bg-bg-soft/40 rounded-[2.5rem] space-y-4 dark:border-dark-border dark:bg-dark-surface text-xs text-light-text-muted shadow-xs">
          <h3 className="font-serif font-semibold text-base text-light-text-main border-b pb-3.5 dark:border-dark-border">
            Contact Info
          </h3>
          <p className="text-[10px] text-light-text-muted/80">
            Shown on your Contact page and footer.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Business Email"
              type="email"
              value={form.businessEmail || ""}
              onChange={(e) => update("businessEmail", e.target.value)}
            />
            <Input
              label="Support Email (optional)"
              type="email"
              value={form.supportEmail || ""}
              onChange={(e) => update("supportEmail", e.target.value)}
            />
            <Input
              label="Business Phone"
              value={form.businessPhone || ""}
              onChange={(e) => update("businessPhone", e.target.value)}
            />
            <Input
              label="WhatsApp Number (include country code, e.g. +91...)"
              placeholder="+91 98765 43210"
              value={form.whatsappNumber || ""}
              onChange={(e) => update("whatsappNumber", e.target.value)}
            />
            <Input
              label="Instagram Handle"
              placeholder="@yourstore"
              value={form.instagram || ""}
              onChange={(e) => update("instagram", e.target.value)}
            />
          </div>
        </section>

        {/* HERO SLIDES */}
        <section className="p-6 md:p-8 border border-light-border bg-bg-soft/40 rounded-[2.5rem] space-y-4 dark:border-dark-border dark:bg-dark-surface text-xs text-light-text-muted shadow-xs">
          <div className="flex justify-between items-center border-b pb-3.5 dark:border-dark-border">
            <h3 className="font-serif font-semibold text-base text-light-text-main">
              Homepage Hero Slides
            </h3>
            <button
              type="button"
              onClick={() => addListItem("heroSlides", emptyHeroSlide)}
              className="min-h-11 px-3 flex items-center gap-1 text-xs font-bold uppercase text-primary hover:underline cursor-pointer"
            >
              <FiPlus size={14} /> Add Slide
            </button>
          </div>
          {(form.heroSlides || []).length === 0 && (
            <p className="text-xs text-light-text-muted">
              No slides yet — your homepage will show a simple welcome banner instead.
            </p>
          )}
          {(form.heroSlides || []).map((slide, idx) => (
            <div
              key={idx}
              className="bg-bg-soft/50 dark:bg-dark-bg/30 p-4 rounded-2xl space-y-3 relative"
            >
              <button
                type="button"
                onClick={() => removeListItem("heroSlides", idx)}
                className="min-h-11 px-2 text-primary dark:text-blush hover:underline text-xs font-bold uppercase flex items-center gap-1 cursor-pointer ml-auto"
              >
                <FiTrash2 size={13} /> Remove
              </button>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Small Tag"
                  value={slide.tag}
                  onChange={(e) => updateListItem("heroSlides", idx, { tag: e.target.value })}
                />
                <Input
                  label="Title"
                  value={slide.title}
                  onChange={(e) => updateListItem("heroSlides", idx, { title: e.target.value })}
                />
                <Input
                  label="Script/Highlight Title"
                  value={slide.scriptTitle}
                  onChange={(e) =>
                    updateListItem("heroSlides", idx, { scriptTitle: e.target.value })
                  }
                />
                <Input
                  label="Description"
                  value={slide.desc}
                  onChange={(e) => updateListItem("heroSlides", idx, { desc: e.target.value })}
                />
                <Input
                  label="Primary Button Text"
                  value={slide.primaryBtn}
                  onChange={(e) =>
                    updateListItem("heroSlides", idx, { primaryBtn: e.target.value })
                  }
                />
                <Input
                  label="Primary Button Link"
                  placeholder="/shop"
                  value={slide.primaryLink}
                  onChange={(e) =>
                    updateListItem("heroSlides", idx, { primaryLink: e.target.value })
                  }
                />
                <Input
                  label="Secondary Button Text"
                  value={slide.secondaryBtn}
                  onChange={(e) =>
                    updateListItem("heroSlides", idx, { secondaryBtn: e.target.value })
                  }
                />
                <Input
                  label="Secondary Button Link"
                  placeholder="/custom-order"
                  value={slide.secondaryLink}
                  onChange={(e) =>
                    updateListItem("heroSlides", idx, { secondaryLink: e.target.value })
                  }
                />
              </div>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <div className="w-20 aspect-[4/5] rounded-t-[999px] rounded-b-xl overflow-hidden bg-blush knit border border-light-border dark:border-dark-border shrink-0 flex items-center justify-center">
                  {slide.image ? (
                    <img
                      src={slide.image}
                      alt={slide.title || "Hero preview"}
                      className="w-full h-full object-cover object-center"
                    />
                  ) : (
                    <span className="font-serif text-lg text-ink/60">
                      {(slide.title || "H").slice(0, 1).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="space-y-1">
                  <label className="min-h-11 inline-flex items-center text-xs font-bold uppercase text-primary hover:underline cursor-pointer">
                    {slide.image ? "Change Image" : "Upload Image"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => addHeroSlideImage(idx, e.target.files)}
                    />
                  </label>
                  <p className="text-[11px] text-light-text-muted max-w-md">
                    Best: wide landscape photo, 2400 × 1200 px (2:1). Keep the subject on the right and the left 40 percent calm so text stays readable. A portrait photo also works and shows in an arch.
                  </p>
                </div>
              </div>
            </div>
          ))}
        </section>

        {/* HIGHLIGHTS / VALUE PROPS */}
        <section className="p-6 md:p-8 border border-light-border bg-bg-soft/40 rounded-[2.5rem] space-y-4 dark:border-dark-border dark:bg-dark-surface text-xs text-light-text-muted shadow-xs">
          <div className="flex justify-between items-center border-b pb-3.5 dark:border-dark-border">
            <h3 className="font-serif font-semibold text-base text-light-text-main">
              Store Highlights
            </h3>
            <button
              type="button"
              onClick={() => addListItem("highlights", emptyHighlight)}
              className="min-h-11 px-3 flex items-center gap-1 text-xs font-bold uppercase text-primary hover:underline cursor-pointer"
            >
              <FiPlus size={14} /> Add Highlight
            </button>
          </div>
          <p className="text-xs text-light-text-muted">
            Shown on your homepage features banner and About page.
          </p>
          {(form.highlights || []).length === 0 && (
            <p className="text-xs text-light-text-muted">No highlights yet.</p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(form.highlights || []).map((h, idx) => (
              <div
                key={idx}
                className="bg-bg-soft/50 dark:bg-dark-bg/30 p-4 rounded-2xl space-y-2 relative"
              >
                <button
                  type="button"
                  aria-label="Remove highlight"
                  onClick={() => removeListItem("highlights", idx)}
                  className="min-w-11 min-h-11 inline-flex items-center justify-center absolute top-1 right-1 text-primary dark:text-blush cursor-pointer"
                >
                  <FiTrash2 size={14} />
                </button>
                <Input
                  label="Emoji Icon"
                  value={h.icon}
                  onChange={(e) => updateListItem("highlights", idx, { icon: e.target.value })}
                />
                <Input
                  label="Title"
                  value={h.title}
                  onChange={(e) => updateListItem("highlights", idx, { title: e.target.value })}
                />
                <Input
                  label="Description"
                  value={h.desc}
                  onChange={(e) => updateListItem("highlights", idx, { desc: e.target.value })}
                />
              </div>
            ))}
          </div>
        </section>

        {/* INSTAGRAM GALLERY */}
        <section className="p-6 md:p-8 border border-light-border bg-bg-soft/40 rounded-[2.5rem] space-y-4 dark:border-dark-border dark:bg-dark-surface text-xs text-light-text-muted shadow-xs">
          <div className="flex justify-between items-center border-b pb-3.5 dark:border-dark-border">
            <h3 className="font-serif font-semibold text-base text-light-text-main">
              Instagram Gallery
            </h3>
            <label className="min-h-11 px-3 flex items-center gap-1 text-xs font-bold uppercase text-primary hover:underline cursor-pointer">
              <FiPlus size={14} /> Add Photo
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => addGalleryImage(e.target.files)}
              />
            </label>
          </div>
          {(form.instagramGallery || []).length === 0 && (
            <p className="text-[10px] text-light-text-muted/70">
              No photos yet — this section stays hidden on your homepage until you add some.
            </p>
          )}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {(form.instagramGallery || []).map((src, idx) => (
              <div
                key={idx}
                className="relative aspect-square rounded-xl overflow-hidden border group"
              >
                <img src={src} alt="" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeListItem("instagramGallery", idx)}
                  className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white cursor-pointer"
                >
                  <FiTrash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* ABOUT PAGE */}
        <section className="p-6 md:p-8 border border-light-border bg-bg-soft/40 rounded-[2.5rem] space-y-4 dark:border-dark-border dark:bg-dark-surface text-xs text-light-text-muted shadow-xs">
          <h3 className="font-serif font-semibold text-base text-light-text-main border-b pb-3.5 dark:border-dark-border">
            About Page
          </h3>
          <Input
            label="Your Story (one paragraph per line)"
            type="textarea"
            rows={5}
            value={form.aboutPolicy || ""}
            onChange={(e) => update("aboutPolicy", e.target.value)}
          />
          <div className="flex items-center gap-3">
            {form.aboutImage && (
              <img
                src={form.aboutImage}
                alt=""
                className="w-20 h-20 rounded-xl object-cover border"
              />
            )}
            <label className="text-[10px] font-bold uppercase text-primary hover:underline cursor-pointer">
              {form.aboutImage ? "Change Image" : "Upload About Image"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => addAboutImage(e.target.files)}
              />
            </label>
          </div>
        </section>

        {/* FAQS */}
        <section className="p-6 md:p-8 border border-light-border bg-bg-soft/40 rounded-[2.5rem] space-y-4 dark:border-dark-border dark:bg-dark-surface text-xs text-light-text-muted shadow-xs">
          <div className="flex justify-between items-center border-b pb-3.5 dark:border-dark-border">
            <h3 className="font-serif font-semibold text-base text-light-text-main">FAQs</h3>
            <button
              type="button"
              onClick={() => addListItem("faqs", emptyFaq)}
              className="min-h-11 px-3 flex items-center gap-1 text-xs font-bold uppercase text-primary hover:underline cursor-pointer"
            >
              <FiPlus size={14} /> Add FAQ
            </button>
          </div>
          {(form.faqs || []).length === 0 && (
            <p className="text-xs text-light-text-muted">No FAQs yet.</p>
          )}
          {(form.faqs || []).map((faq, idx) => (
            <div
              key={idx}
              className="bg-bg-soft/50 dark:bg-dark-bg/30 p-4 rounded-2xl space-y-2 relative"
            >
              <button
                type="button"
                onClick={() => removeListItem("faqs", idx)}
                className="min-h-11 px-2 text-primary dark:text-blush hover:underline text-xs font-bold uppercase flex items-center gap-1 cursor-pointer ml-auto"
              >
                <FiTrash2 size={13} /> Remove
              </button>
              <Input
                label="Question"
                value={faq.question}
                onChange={(e) => updateListItem("faqs", idx, { question: e.target.value })}
              />
              <Input
                label="Answer"
                type="textarea"
                rows={2}
                value={faq.answer}
                onChange={(e) => updateListItem("faqs", idx, { answer: e.target.value })}
              />
            </div>
          ))}
        </section>

        {/* POLICIES */}
        <section className="p-6 md:p-8 border border-light-border bg-bg-soft/40 rounded-[2.5rem] space-y-4 dark:border-dark-border dark:bg-dark-surface text-xs text-light-text-muted shadow-xs">
          <h3 className="font-serif font-semibold text-base text-light-text-main border-b pb-3.5 dark:border-dark-border">
            Policy Pages
          </h3>
          <Input
            label="Shipping Policy"
            type="textarea"
            rows={3}
            value={form.shippingPolicy || ""}
            onChange={(e) => update("shippingPolicy", e.target.value)}
          />
          <Input
            label="Returns & Refunds Policy"
            type="textarea"
            rows={3}
            value={form.refundPolicy || ""}
            onChange={(e) => update("refundPolicy", e.target.value)}
          />
          <Input
            label="Privacy Policy"
            type="textarea"
            rows={3}
            value={form.privacyPolicy || ""}
            onChange={(e) => update("privacyPolicy", e.target.value)}
          />
          <Input
            label="Terms of Service"
            type="textarea"
            rows={3}
            value={form.termsPolicy || ""}
            onChange={(e) => update("termsPolicy", e.target.value)}
          />
        </section>

        {/* SHIPPING & TAX */}
        <section className="p-6 md:p-8 border border-light-border bg-bg-soft/40 rounded-[2.5rem] space-y-4 dark:border-dark-border dark:bg-dark-surface text-xs text-light-text-muted shadow-xs">
          <h3 className="font-serif font-semibold text-base text-light-text-main border-b pb-3.5 dark:border-dark-border">
            Shipping, Tax & Payments
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Standard Shipping Charge"
              type="number"
              step="0.01"
              value={form.shippingCharge ?? 0}
              onChange={(e) => update("shippingCharge", parseFloat(e.target.value) || 0)}
            />
            <Input
              label="Free Shipping Above"
              type="number"
              step="0.01"
              value={form.freeShippingAbove ?? 0}
              onChange={(e) => update("freeShippingAbove", parseFloat(e.target.value) || 0)}
            />
            <Input
              label="Tax Rate (%)"
              type="number"
              step="0.01"
              value={taxRatePercentInput}
              onChange={(e) => setTaxRatePercentInput(e.target.value)}
            />
          </div>
          <Input
            label="Merchant UPI ID (VPA)"
            placeholder="yourstore@upi"
            value={form.upiVpa || ""}
            onChange={(e) => update("upiVpa", e.target.value)}
            helperText="Shown to customers who choose UPI at checkout."
          />
        </section>

        <Button
          type="submit"
          variant="primary"
          iconLeft={<FiSave />}
          loading={isSaving}
          className="bg-primary hover:bg-primary-hover border-primary text-xs font-bold uppercase tracking-wider rounded-full py-3 px-8 shadow-sm"
        >
          Save All Settings
        </Button>
      </form>

      {/* CONTACT MESSAGES INBOX */}
      <section className="p-6 md:p-8 border border-light-border bg-bg-soft/40 rounded-[2.5rem] space-y-4 dark:border-dark-border dark:bg-dark-surface text-xs text-light-text-muted shadow-xs">
        <h3 className="font-serif font-semibold text-base text-light-text-main border-b pb-3.5 dark:border-dark-border flex items-center gap-2">
          <FiMail /> Contact Form Messages{" "}
          {messages.filter((m) => !m.isRead).length > 0 && (
            <Badge variant="primary">{messages.filter((m) => !m.isRead).length} new</Badge>
          )}
        </h3>
        {messages.length === 0 ? (
          <p className="text-xs text-light-text-muted">No messages yet.</p>
        ) : (
          <div className="space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`p-4 rounded-2xl border border-light-border dark:border-dark-border ${msg.isRead ? "bg-bg-soft/30 dark:bg-dark-bg/40" : "bg-blush/35 dark:bg-dark-surface-hover border-primary/20"}`}
              >
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <strong className="text-light-text-main block">
                      {msg.name}{" "}
                      <span className="font-normal text-light-text-muted">— {msg.email}</span>
                    </strong>
                    <p className="mt-1.5 leading-relaxed">{msg.message}</p>
                    <span className="text-xs text-light-text-muted block mt-1.5">
                      {new Date(msg.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    {!msg.isRead && (
                      <button
                        type="button"
                        onClick={() => handleMarkRead(msg.id)}
                        className="min-h-11 px-3 text-xs font-bold uppercase text-primary hover:underline cursor-pointer"
                      >
                        Mark Read
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteMessage(msg.id)}
                      className="min-h-11 px-3 text-xs font-bold uppercase text-primary dark:text-blush hover:underline cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminSettingsPage;
