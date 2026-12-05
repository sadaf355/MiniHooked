import React from "react";
import { cn } from "../utils/cn";

export const Badge = ({
  children,
  variant = "primary", // primary (dusty rose), secondary (blush pink), success/highlight (deep green), warning, error, neutral
  size = "md", // sm, md
  className,
}) => {
  const baseStyles =
    "inline-flex items-center justify-center font-medium rounded-full tracking-wide uppercase";

  const variants = {
    primary: "bg-primary/10 text-primary border border-primary/20",
    secondary: "bg-secondary/10 text-secondary border border-secondary/20",
    success: "bg-highlight text-[#fbf6ee] border border-highlight",
    highlight: "bg-sage-soft text-highlight border border-highlight/20 dark:bg-dark-surface dark:text-sage-soft",
    warning: "bg-sand text-ink border border-ink/15 dark:bg-dark-surface dark:text-sand",
    error: "bg-blush text-primary border border-primary/20 dark:bg-dark-surface dark:text-blush",
    neutral: "bg-bg-soft text-light-text-muted border border-light-border dark:bg-dark-surface",
  };

  const sizes = {
    sm: "px-2.5 py-0.5 text-[10px]",
    md: "px-3.5 py-1 text-xs",
  };

  return (
    <span className={cn(baseStyles, variants[variant], sizes[size], className)}>{children}</span>
  );
};
