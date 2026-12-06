import React from "react";
import { motion } from "framer-motion";
import { cn } from "../utils/cn";
import { buttonScale } from "../animations";
import { LoadingSpinner } from "./LoadingSpinner";

export const Button = React.forwardRef(
  (
    {
      children,
      onClick,
      type = "button",
      variant = "primary", // primary, outline, soft, secondary, ghost, text
      size = "md", // sm, md, lg
      className,
      disabled = false,
      loading = false,
      iconLeft,
      iconRight,
      fullWidth = false,
      ...props
    },
    ref,
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-bold rounded-full transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer";

    const variants = {
      primary:
        "bg-cherry text-ivory border-2 border-cherry hover:bg-cherry-deep hover:border-cherry-deep hover:-translate-y-0.5 shadow-xs",
      outline:
        "border-2 border-walnut dark:border-dark-border bg-transparent text-light-text-main hover:bg-walnut hover:text-ivory dark:hover:bg-ivory dark:hover:text-walnut",
      soft: "bg-blush text-walnut border-2 border-blush hover:bg-blush-soft hover:border-blush-soft dark:bg-[#5c2b33] dark:text-dark-text-main dark:border-[#5c2b33]",
      secondary:
        "bg-walnut text-ivory border-2 border-walnut hover:bg-cherry-deep hover:border-cherry-deep hover:-translate-y-0.5",
      ghost:
        "bg-transparent border-2 border-transparent text-light-text-main hover:bg-cream dark:hover:bg-dark-surface-hover",
      text: "bg-transparent text-cherry dark:text-[#f27a8b] hover:underline p-0 rounded-none font-semibold",
    };

    const sizes = {
      sm: "px-5 min-h-11 py-2 text-sm",
      md: "px-[30px] py-[14px] min-h-11 text-[17px] leading-none",
      lg: "px-8 py-4 min-h-12 text-[17px] leading-none",
    };

    return (
      <motion.button
        ref={ref}
        type={type}
        onClick={onClick}
        disabled={disabled || loading}
        variants={buttonScale}
        whileHover={disabled || loading ? undefined : "whileHover"}
        whileTap={disabled || loading ? undefined : "whileTap"}
        className={cn(
          baseStyles,
          variants[variant] || variants.primary,
          variant !== "text" && sizes[size],
          fullWidth && "w-full",
          className,
        )}
        {...props}
      >
        {loading && <LoadingSpinner size="sm" className="mr-2 border-current" />}
        {!loading && iconLeft && <span className="mr-2 inline-flex">{iconLeft}</span>}
        <span>{children}</span>
        {!loading && iconRight && <span className="ml-2 inline-flex">{iconRight}</span>}
      </motion.button>
    );
  },
);

Button.displayName = "Button";
