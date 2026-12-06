import React from "react";
import { cn } from "../utils/cn";

export const Badge = ({
  children,
  variant = "primary",
  size = "md",
  className,
}) => {
  const baseStyles =
    "inline-flex items-center justify-center font-bold rounded-full tracking-wide uppercase";

  const variants = {
    primary:
      "bg-blush-soft text-cherry-deep border border-cherry/30 dark:bg-[#5c2b33] dark:text-[#f5ebdd] dark:border-[#f27a8b]/40",
    secondary:
      "bg-blush text-walnut border border-walnut/20 dark:bg-[#5c2b33] dark:text-[#f5ebdd]",
    success:
      "bg-walnut text-ivory border border-walnut dark:bg-[#483220] dark:text-[#f5ebdd] dark:border-dark-border",
    highlight:
      "bg-blush text-walnut border border-cherry/25 dark:bg-dark-surface dark:text-[#f5ebdd] dark:border-dark-border",
    warning:
      "bg-oat text-walnut border border-walnut/25 dark:bg-dark-surface dark:text-oat dark:border-dark-border",
    error:
      "bg-cherry text-ivory border border-cherry dark:bg-cherry dark:text-ivory",
    neutral:
      "bg-cream text-light-text-muted border border-light-border dark:bg-dark-surface dark:border-dark-border",
  };

  const sizes = {
    sm: "px-2.5 py-0.5 text-[10px]",
    md: "px-3.5 py-1 text-xs",
  };

  return (
    <span className={cn(baseStyles, variants[variant] || variants.primary, sizes[size], className)}>
      {children}
    </span>
  );
};
