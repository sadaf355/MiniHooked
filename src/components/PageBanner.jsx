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
  align = "left",
  className,
}) => {
  const showArch = Boolean(categoryImage || categoryName);
  const isCentered = align === "center" && !showArch && !rightSlot;

  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-[26px] border-2 border-dashed border-cherry/33 dark:border-[#f27a8b]/35 bg-cream dark:bg-dark-surface px-6 py-8 md:px-10 md:py-10",
        isCentered ? "text-center" : "text-left",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none -top-12 -right-10 absolute w-48 h-48 rounded-full bg-blush/40 dark:bg-cherry/10 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none -bottom-14 left-12 absolute w-44 h-44 rounded-full bg-sage/20 dark:bg-sage/5 blur-2xl"
      />

      <div
        className={cn(
          "relative z-10 flex flex-col gap-6",
          !isCentered && "md:flex-row md:items-center justify-between",
          isCentered && "items-center",
        )}
      >
        <div className={cn("max-w-2xl space-y-2.5", isCentered && "mx-auto flex flex-col items-center")}>
          {breadcrumbs?.length > 0 && (
            <div className="mb-1">
              <Breadcrumb items={breadcrumbs} />
            </div>
          )}

          {eyebrow && (
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-cherry dark:text-[#f27a8b]">
              {eyebrow}
            </p>
          )}

          <h2 className="font-serif font-bold text-light-text-main leading-[1.08]">
            {title}
            {accent && (
              <>
                {" "}
                <span className="it">{accent}</span>
              </>
            )}
          </h2>

          {subtitle && (
            <p className="text-[17px] text-light-text-muted leading-relaxed max-w-xl">
              {subtitle}
            </p>
          )}
        </div>

        {showArch ? (
          <div className="w-28 sm:w-32 shrink-0 self-start md:self-center rounded-t-[999px] rounded-b-[28px] outline-[3px] outline-dashed outline-cherry/65 outline-offset-[5px]">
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
