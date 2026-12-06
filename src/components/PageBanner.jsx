import React from "react";
import { ArchImage } from "./ArchImage";
import { Breadcrumb } from "./Breadcrumb";
import { cn } from "../utils/cn";

export const PageBanner = ({
  breadcrumbs,
  eyebrow,
  title,
  accent,
  subtitle,
  categoryImage,
  categoryName,
  rightSlot,
  className,
}) => {
  const showArch = Boolean(categoryImage || categoryName);

  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-[2rem] border border-light-border dark:border-dark-border bg-bg-soft/75 dark:bg-dark-surface px-6 py-8 md:px-10 md:py-10 text-left",
        className,
      )}
    >
      {/* Subtle decorative pastel blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none -top-12 -right-10 absolute w-48 h-48 rounded-full bg-blush/50 dark:bg-primary/10 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none -bottom-14 left-12 absolute w-44 h-44 rounded-full bg-sage-soft/50 dark:bg-highlight/10 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none top-4 left-1/2 absolute w-32 h-32 rounded-full bg-lavender/45 dark:bg-lavender/5 blur-2xl"
      />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-2xl space-y-2.5">
          {breadcrumbs?.length > 0 && (
            <div className="mb-1">
              <Breadcrumb items={breadcrumbs} />
            </div>
          )}

          {eyebrow && (
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-highlight">
              {eyebrow}
            </p>
          )}

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-normal text-light-text-main leading-[1.08] tracking-tight">
            {title}
            {accent && (
              <>
                {" "}
                <em className="text-primary font-normal italic">{accent}</em>
              </>
            )}
          </h1>

          {subtitle && (
            <p className="text-sm sm:text-base text-light-text-muted leading-relaxed max-w-xl">
              {subtitle}
            </p>
          )}
        </div>

        {showArch ? (
          <div className="w-28 sm:w-32 shrink-0 self-start md:self-center">
            <ArchImage
              src={categoryImage}
              alt={categoryName || title}
              label={categoryName || title}
              aspect="3/4"
            />
          </div>
        ) : rightSlot ? (
          <div className="shrink-0">{rightSlot}</div>
        ) : null}
      </div>
    </section>
  );
};

export default PageBanner;
