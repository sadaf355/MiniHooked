import React, { useState, useMemo } from "react";
import { usePageTitle } from "../hooks/usePageTitle";
import { Link } from "react-router-dom";
import { Button, Input, SectionHeader, Breadcrumb, EmptyState } from "../components";
import { FiChevronDown, FiMail, FiInstagram, FiMapPin, FiPhone } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import { useSettings } from "../hooks";
import { ContactService } from "../services";

export const AboutPage = () => {
  usePageTitle("About");
  const { settings } = useSettings();
  const storeName = settings?.storeName || "our boutique";
  const aboutContent = settings?.aboutPolicy || "";
  const aboutImage = settings?.aboutImage || "";
  const highlights = settings?.highlights || [];

  return (
    <div className="w-full max-w-7xl mx-auto px-6 md:px-12 py-10 text-left">
      <div className="mb-6">
        <Breadcrumb items={[{ label: "About Us", path: "/about" }]} />
      </div>

      <SectionHeader title="Our Story" subtitle={`Behind ${storeName}`} align="center" />

      {aboutContent || aboutImage ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-20">
          {aboutContent && (
            <div className="space-y-6">
              {aboutContent
                .split("\n")
                .filter(Boolean)
                .map((para, idx) => (
                  <p
                    key={idx}
                    className="text-sm md:text-base text-light-text-muted leading-relaxed"
                  >
                    {para}
                  </p>
                ))}
            </div>
          )}
          {aboutImage && (
            <div className="w-full aspect-[4/3] rounded-[2.5rem] overflow-hidden border bg-bg-soft shadow-md">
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {highlights.map((item, idx) => (
            <div
              key={idx}
              className="p-8 border border-light-border bg-bg-soft/10 rounded-3xl dark:bg-dark-surface/20 dark:border-dark-border"
            >
              <span className="text-2xl block mb-3">{item.icon}</span>
              <h4 className="font-serif font-semibold text-lg text-light-text-main mb-3">
                {item.title}
              </h4>
              <p className="text-sm text-light-text-muted leading-relaxed">{item.desc}</p>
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
  const instagramHandle = settings?.instagram || "";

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
    <div className="w-full max-w-7xl mx-auto px-6 md:px-12 py-10 text-left">
      <div className="mb-6">
        <Breadcrumb items={[{ label: "Contact Us", path: "/contact" }]} />
      </div>

      <SectionHeader title="Say Hello" subtitle="Get In Touch" align="center" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
        <div className="lg:col-span-1 border border-light-border bg-bg-soft/15 p-6 md:p-8 rounded-[2.5rem] space-y-6 dark:bg-dark-surface/20 dark:border-dark-border">
          <h3 className="font-serif font-semibold text-xl text-light-text-main">Get in touch</h3>

          <div className="space-y-4 text-sm text-light-text-muted">
            {contactEmail && (
              <div className="flex items-center gap-3">
                <FiMail className="text-primary shrink-0" size={16} />
                <span>{contactEmail}</span>
              </div>
            )}
            {contactPhone && (
              <div className="flex items-center gap-3">
                <FiPhone className="text-primary shrink-0" size={16} />
                <span>{contactPhone}</span>
              </div>
            )}
            {instagramHandle && (
              <div className="flex items-center gap-3">
                <FiInstagram className="text-primary shrink-0" size={16} />
                <a
                  href={`https://instagram.com/${instagramHandle.replace("@", "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  {instagramHandle}
                </a>
              </div>
            )}
            {!contactEmail && !contactPhone && !instagramHandle && (
              <p>Use the form to reach out — we'll get back to you soon.</p>
            )}
          </div>

          <div className="p-4 bg-bg-warm rounded-2xl border text-xs text-light-text-muted dark:bg-dark-bg dark:border-dark-border">
            Looking for quick shipping answers or order timelines? Browse our{" "}
            <Link to="/faq" className="text-primary hover:underline font-semibold">
              FAQ Page
            </Link>
            .
          </div>
        </div>

        <div className="lg:col-span-2 p-6 md:p-8 border border-light-border rounded-[2.5rem] bg-bg-warm/40 dark:bg-dark-surface/15 dark:border-dark-border">
          {isSent ? (
            <div className="text-center py-10 space-y-4">
              <div className="text-4xl">💌</div>
              <h3 className="font-serif font-semibold text-2xl text-light-text-main">
                Message Received!
              </h3>
              <p className="text-sm text-light-text-muted leading-relaxed max-w-sm mx-auto">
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

              {error && <p className="text-xs text-primary dark:text-blush font-semibold">{error}</p>}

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
  const faqs = settings?.faqs || [];
  const [search, setSearch] = useState("");
  const [activeAccordion, setActiveAccordion] = useState(null);

  const filteredFaqs = useMemo(() => {
    return faqs.filter(
      (faq) =>
        faq.question.toLowerCase().includes(search.toLowerCase()) ||
        faq.answer.toLowerCase().includes(search.toLowerCase()),
    );
  }, [search, faqs]);

  return (
    <div className="w-full max-w-7xl mx-auto px-6 md:px-12 py-10 text-left">
      <div className="mb-6">
        <Breadcrumb items={[{ label: "FAQ", path: "/faq" }]} />
      </div>

      <SectionHeader title="Frequently Asked Questions" subtitle="Support Portal" align="center" />

      {faqs.length > 0 && (
        <div className="max-w-lg mx-auto mb-10">
          <input
            type="text"
            placeholder="Search FAQs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-full border border-light-border bg-bg-warm/75 px-5 py-3 text-sm text-light-text-main focus:border-primary focus:bg-bg-warm focus:outline-none dark:bg-dark-surface/50 dark:border-dark-border"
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
        <div className="max-w-2xl mx-auto space-y-4">
          {filteredFaqs.map((faq, idx) => {
            const isOpen = activeAccordion === idx;
            return (
              <div
                key={idx}
                className="border border-light-border bg-bg-warm/30 rounded-2xl overflow-hidden dark:border-dark-border dark:bg-dark-surface/10"
              >
                <button
                  onClick={() => setActiveAccordion(isOpen ? null : idx)}
                  className="w-full flex justify-between items-center px-6 py-4 font-serif font-semibold text-base md:text-lg text-light-text-main hover:text-primary transition-colors cursor-pointer text-left"
                >
                  <span>{faq.question}</span>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    className="text-light-text-muted shrink-0 ml-4"
                  >
                    <FiChevronDown size={20} />
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <p className="px-6 pb-5 pt-1 text-sm text-light-text-muted leading-relaxed border-t border-light-border/40 dark:border-dark-border/40">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// POLICY PAGES - all content pulled from admin settings, no hardcoded fallback text
const PolicyPage = ({ title, subtitle, content }) => (
  <div className="w-full max-w-3xl mx-auto px-6 py-10 text-left">
    <SectionHeader title={title} subtitle={subtitle} />
    {content ? (
      <div className="prose text-sm text-light-text-muted leading-relaxed space-y-4">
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
);

export const PrivacyPage = () => {
  usePageTitle("Privacy policy");
  const { settings } = useSettings();
  return (
    <PolicyPage
      title="Privacy Policy"
      subtitle={`${settings?.storeName || "Store"} Legal`}
      content={settings?.privacyPolicy}
    />
  );
};

export const TermsPage = () => {
  usePageTitle("Terms of service");
  const { settings } = useSettings();
  return (
    <PolicyPage
      title="Terms of Service"
      subtitle={`${settings?.storeName || "Store"} Legal`}
      content={settings?.termsPolicy}
    />
  );
};

export const ShippingPolicyPage = () => {
  usePageTitle("Shipping policy");
  const { settings } = useSettings();
  return (
    <PolicyPage
      title="Shipping Policies"
      subtitle={`${settings?.storeName || "Store"} Legal`}
      content={settings?.shippingPolicy}
    />
  );
};

export const RefundPolicyPage = () => {
  usePageTitle("Order policy");
  const { settings } = useSettings();
  return (
    <PolicyPage
      title="Order Policy"
      subtitle={`${settings?.storeName || "Store"} Legal`}
      content={settings?.refundPolicy}
    />
  );
};
