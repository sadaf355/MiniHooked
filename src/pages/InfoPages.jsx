import React, { useState, useMemo } from "react";
import { usePageTitle } from "../hooks/usePageTitle";
import { Link } from "react-router-dom";
import { Button, Input, PageBanner, EmptyState } from "../components";
import { FiMail, FiInstagram, FiPhone } from "react-icons/fi";
import { useSettings } from "../hooks";
import { ContactService } from "../services";
import { cleanInstagramHandle, instagramProfileUrl, instagramDmUrl } from "../utils/formatters";

export const AboutPage = () => {
  usePageTitle("About");
  const { settings } = useSettings();
  const storeName = settings?.storeName || "MiniHooked";
  const aboutContent = settings?.aboutPolicy || "";
  const aboutImage = settings?.aboutImage || "";
  const highlights = settings?.highlights || [];

  return (
    <div className="site-container py-8 md:py-12 space-y-12 text-left">
      <PageBanner
        align="center"
        breadcrumbs={[{ label: "About Us", path: "/about" }]}
        eyebrow={`Behind ${storeName}`}
        title="Our"
        accent="story"
      />

      {aboutContent || aboutImage ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {aboutContent && (
            <div className="space-y-5 max-w-[720px] mx-auto">
              {aboutContent
                .split("\n")
                .filter(Boolean)
                .map((para, idx) => (
                  <p
                    key={idx}
                    className="text-[17px] text-light-text-muted leading-relaxed"
                  >
                    {para}
                  </p>
                ))}
            </div>
          )}
          {aboutImage && (
            <div className="w-full max-w-md mx-auto aspect-[4/5] rounded-t-[200px] rounded-b-[28px] overflow-hidden border-2 border-dashed border-cherry/33 bg-oat knit shadow-md">
              <img src={aboutImage} alt={storeName} className="w-full h-full object-cover" />
            </div>
          )}
        </div>
      ) : (
        <EmptyState
          title="Our story is coming soon"
          description="Check back shortly to learn more about us."
        />
      )}

      {highlights.length > 0 && (
        <div className="pt-8 border-t-2 border-dashed border-cherry/25 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {highlights.map((item, idx) => (
            <div
              key={idx}
              className="p-5 border-2 border-dashed border-cherry/33 bg-cream rounded-[22px] dark:bg-dark-surface dark:border-dark-border"
            >
              <span className="text-xl block mb-2">{item.icon}</span>
              <h4 className="font-serif font-bold text-[17px] text-light-text-main mb-1.5">
                {item.title}
              </h4>
              <p className="text-[14px] text-light-text-muted leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const ContactPage = () => {
  usePageTitle("Contact");
  const { settings } = useSettings();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSent, setIsSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const contactEmail = settings?.businessEmail || settings?.supportEmail || "";
  const contactPhone = settings?.businessPhone || "";
  const instagramHandle = cleanInstagramHandle(settings?.instagram);
  const instagramUrl = instagramProfileUrl(settings?.instagram);
  const igDmUrl = instagramDmUrl(settings?.instagram);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !message) return;
    setIsSubmitting(true);
    setError("");
    const res = await ContactService.sendMessage({ name, email, message });
    setIsSubmitting(false);
    if (res.success) {
      setIsSent(true);
    } else {
      setError(res.message || "Couldn't send your message. Please try again.");
    }
  };

  return (
    <div className="site-container py-8 md:py-12 space-y-10 text-left">
      <PageBanner
        align="center"
        breadcrumbs={[{ label: "Contact Us", path: "/contact" }]}
        eyebrow="Get in touch"
        title="Say"
        accent="hello"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-1 border-2 border-dashed border-cherry/33 bg-cream p-6 md:p-8 rounded-[26px] space-y-6 dark:bg-dark-surface dark:border-dark-border">
          <h3 className="font-serif font-bold text-[22px] text-light-text-main">Get in touch</h3>

          <div className="space-y-4 text-[16px] text-light-text-muted">
            {contactEmail && (
              <div className="flex items-center gap-3">
                <FiMail className="text-cherry dark:text-[#f27a8b] shrink-0" size={16} />
                <span>{contactEmail}</span>
              </div>
            )}
            {contactPhone && (
              <div className="flex items-center gap-3">
                <FiPhone className="text-cherry dark:text-[#f27a8b] shrink-0" size={16} />
                <span>{contactPhone}</span>
              </div>
            )}
            {instagramUrl && (
              <div className="flex items-center gap-3 min-w-0">
                <FiInstagram className="text-cherry dark:text-[#f27a8b] shrink-0" size={16} />
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-11 inline-flex items-center hover:text-cherry hover:underline break-all"
                >
                  @{instagramHandle}
                </a>
              </div>
            )}
            {igDmUrl && (
              <a
                href={igDmUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full rounded-full bg-cherry hover:bg-cherry-deep text-ivory px-5 min-h-11 text-sm font-bold transition-colors"
              >
                <FiInstagram size={16} />
                <span>Message us on Instagram</span>
              </a>
            )}
            {!contactEmail && !contactPhone && !instagramHandle && (
              <p>Use the form to reach out — we'll get back to you soon.</p>
            )}
          </div>

          <div className="p-4 bg-ivory rounded-[18px] border-2 border-dashed border-cherry/25 text-xs text-light-text-muted dark:bg-dark-bg dark:border-dark-border">
            Looking for quick shipping answers or order timelines? Browse our{" "}
            <Link to="/faq" className="text-cherry dark:text-[#f27a8b] hover:underline font-bold">
              FAQ Page
            </Link>
            .
          </div>
        </div>

        <div className="lg:col-span-2 p-6 md:p-8 border-2 border-dashed border-cherry/33 rounded-[26px] bg-cream dark:bg-dark-surface dark:border-dark-border">
          {isSent ? (
            <div className="text-center py-10 space-y-4">
              <div className="text-4xl">💌</div>
              <h3 className="font-serif font-bold text-2xl text-light-text-main">
                Message Received!
              </h3>
              <p className="text-[16px] text-light-text-muted leading-relaxed max-w-sm mx-auto">
                Thanks for reaching out! We'll get back to your inbox soon.
              </p>
              <Button
                onClick={() => {
                  setIsSent(false);
                  setName("");
                  setEmail("");
                  setMessage("");
                }}
                variant="outline"
              >
                Send Another Message
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Your Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <Input
                  label="Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <Input
                label="Your Message"
                type="textarea"
                placeholder="How can we help?"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />

              {error && <p className="text-xs text-cherry dark:text-[#f27a8b] font-bold">{error}</p>}

              <Button type="submit" variant="primary" fullWidth size="lg" loading={isSubmitting}>
                Submit Message
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export const FaqPage = () => {
  usePageTitle("FAQ");
  const { settings } = useSettings();
  const faqs = useMemo(() => settings?.faqs || [], [settings?.faqs]);
  const [search, setSearch] = useState("");

  const filteredFaqs = useMemo(() => {
    return faqs.filter(
      (faq) =>
        faq.question.toLowerCase().includes(search.toLowerCase()) ||
        faq.answer.toLowerCase().includes(search.toLowerCase()),
    );
  }, [search, faqs]);

  return (
    <div className="site-container py-8 md:py-12 space-y-10 text-left">
      <PageBanner
        align="center"
        breadcrumbs={[{ label: "FAQ", path: "/faq" }]}
        eyebrow="Support"
        title="Frequently asked"
        accent="questions"
      />

      {faqs.length > 0 && (
        <div className="max-w-lg mx-auto">
          <input
            type="text"
            placeholder="Search FAQs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full min-h-11 rounded-[14px] border-2 border-walnut/20 dark:border-dark-border bg-white dark:bg-dark-surface px-5 py-2.5 text-[16px] text-light-text-main focus:border-cherry focus:outline-none"
          />
        </div>
      )}

      {filteredFaqs.length === 0 ? (
        <EmptyState
          title={faqs.length === 0 ? "No FAQs yet" : "No Matching FAQs"}
          description={
            faqs.length === 0
              ? "Check back soon, or reach out directly."
              : "Try a different keyword or contact us directly."
          }
          action={
            <Link to="/contact">
              <Button variant="primary">Contact Us</Button>
            </Link>
          }
        />
      ) : (
        <div className="max-w-[720px] mx-auto">
          {filteredFaqs.map((faq, idx) => (
            <details
              key={idx}
              className="group border-b-2 border-dashed border-cherry/30 dark:border-[#f27a8b]/30 py-4"
            >
              <summary className="list-none cursor-pointer flex items-center justify-between gap-4 min-h-11 font-serif font-semibold text-[20px] text-light-text-main select-none">
                <span>{faq.question}</span>
                <span
                  aria-hidden="true"
                  className="shrink-0 w-8 h-8 flex items-center justify-center font-sans text-2xl font-normal text-cherry dark:text-[#f27a8b] transition-transform duration-200 group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 pr-8 text-[17px] text-light-text-muted leading-relaxed">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      )}
    </div>
  );
};

// POLICY PAGES - all content pulled from admin settings, no hardcoded fallback text
const PolicyPage = ({ title, accent, subtitle, content }) => (
  <div className="site-container py-8 md:py-12 space-y-10 text-left">
    <PageBanner align="center" eyebrow={subtitle} title={title} accent={accent} />
    <div className="max-w-[720px] mx-auto">
      {content ? (
        <div className="text-[17px] text-light-text-muted leading-relaxed space-y-5 border-t-2 border-dashed border-cherry/25 pt-8">
          {content
            .split("\n")
            .filter(Boolean)
            .map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
        </div>
      ) : (
        <EmptyState
          title="Not published yet"
          description="This page hasn't been set up yet — check back soon."
        />
      )}
    </div>
  </div>
);

export const PrivacyPage = () => {
  usePageTitle("Privacy policy");
  const { settings } = useSettings();
  return (
    <PolicyPage
      title="Privacy"
      accent="policy"
      subtitle={`${settings?.storeName || "MiniHooked"} Legal`}
      content={settings?.privacyPolicy}
    />
  );
};

export const TermsPage = () => {
  usePageTitle("Terms of service");
  const { settings } = useSettings();
  return (
    <PolicyPage
      title="Terms of"
      accent="service"
      subtitle={`${settings?.storeName || "MiniHooked"} Legal`}
      content={settings?.termsPolicy}
    />
  );
};

export const ShippingPolicyPage = () => {
  usePageTitle("Shipping policy");
  const { settings } = useSettings();
  return (
    <PolicyPage
      title="Shipping"
      accent="policy"
      subtitle={`${settings?.storeName || "MiniHooked"} Info`}
      content={settings?.shippingPolicy}
    />
  );
};

export const RefundPolicyPage = () => {
  usePageTitle("Order policy");
  const { settings } = useSettings();
  return (
    <PolicyPage
      title="Order"
      accent="policy"
      subtitle={`${settings?.storeName || "MiniHooked"} Info`}
      content={settings?.refundPolicy}
    />
  );
};
