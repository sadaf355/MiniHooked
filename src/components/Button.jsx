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
      variant = "primary", // primary, secondary, outline, ghost, text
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
      "inline-flex items-center justify-center font-medium rounded-full transition-colors focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer";

    const variants = {
      // Primary is terracotta
      primary: "bg-primary text-white hover:bg-primary-hover",
      // Secondary is sage green
      secondary: "bg-highlight text-white hover:bg-highlight-hover",
      // Outline style
      outline:
        "border-[1.5px] border-light-text-main bg-transparent text-light-text-main hover:bg-bg-soft/20 dark:hover:bg-dark-surface-hover/20",
      // Ghost transparent style
      ghost:
        "bg-transparent text-light-text-main hover:bg-bg-soft/40 dark:hover:bg-dark-surface-hover/40",
      // Link / Text style
      text: "bg-transparent text-primary hover:text-primary-hover underline p-0 rounded-none font-normal",
    };

    const sizes = {
      sm: "px-4 min-h-11 py-2 text-xs",
      md: "px-6 min-h-11 py-2.5 text-sm",
      lg: "px-8 min-h-12 py-3.5 text-base",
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
          variants[variant],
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
