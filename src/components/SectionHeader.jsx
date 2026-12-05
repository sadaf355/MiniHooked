import React from "react";
import { cn } from "../utils/cn";

export const SectionHeader = ({
  title,
  subtitle,
  action, // e.g. a link or button
  align = "left", // left, center
  className,
}) => {
  return (
    <div
      className={cn(
        "flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 md:mb-12",
        align === "center" && "text-center md:items-center md:justify-center md:text-center",
        className,
      )}
    >
      <div className={cn(align === "center" && "mx-auto max-w-xl")}>
        {subtitle && (
          <span className="text-xs font-semibold uppercase tracking-widest text-primary mb-2 block">
            {subtitle}
          </span>
        )}
        <h2 className="text-3xl md:text-4xl font-serif text-light-text-main font-semibold tracking-wide">
          {title}
        </h2>
      </div>
      {action && <div className={cn("shrink-0", align === "center" && "mt-2")}>{action}</div>}
    </div>
  );
};
