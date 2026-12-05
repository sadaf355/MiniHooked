import React, { useState } from "react";
import { cn } from "../utils/cn";
import { FiEye, FiEyeOff } from "react-icons/fi";

export const Input = React.forwardRef(
  (
    {
      label,
      type = "text",
      error,
      helperText,
      iconLeft,
      iconRight,
      className,
      wrapperClassName,
      rows = 4, // for textarea
      ...props
    },
    ref,
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const isTextArea = type === "textarea";

    // Handle password toggle
    const isPassword = type === "password";
    const inputType = isPassword ? (showPassword ? "text" : "password") : type;

    const inputBaseStyles =
      "w-full min-h-11 rounded-2xl border border-light-border bg-bg-warm/50 px-4 py-3 text-sm text-light-text-main transition-all placeholder:text-light-text-muted/75 focus:border-primary focus:bg-bg-warm focus:ring-1 focus:ring-primary dark:bg-dark-surface/50 dark:focus:bg-dark-surface focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed";

    return (
      <div className={cn("flex flex-col gap-1.5 w-full text-left", wrapperClassName)}>
        {label && (
          <label className="text-xs font-semibold uppercase tracking-wider text-light-text-muted">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {iconLeft && (
            <div className="absolute left-4 text-light-text-muted/80 pointer-events-none">
              {iconLeft}
            </div>
          )}

          {isTextArea ? (
            <textarea
              ref={ref}
              rows={rows}
              className={cn(
                inputBaseStyles,
                iconLeft && "pl-11",
                iconRight && "pr-11",
                error && "border-primary focus:border-primary focus:ring-primary",
                className,
              )}
              {...props}
            />
          ) : (
            <input
              ref={ref}
              type={inputType}
              className={cn(
                inputBaseStyles,
                iconLeft && "pl-11",
                iconRight || isPassword ? "pr-12" : "",
                error && "border-primary focus:border-primary focus:ring-primary",
                className,
              )}
              {...props}
            />
          )}

          {/* Right Icon / Password Toggle */}
          {isPassword ? (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-1 min-w-11 min-h-11 inline-flex items-center justify-center text-light-text-muted hover:text-light-text-main cursor-pointer"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
            </button>
          ) : (
            iconRight && (
              <div className="absolute right-4 text-light-text-muted/80 pointer-events-none">
                {iconRight}
              </div>
            )
          )}
        </div>

        {error ? (
          <p className="text-xs text-primary mt-0.5">{error}</p>
        ) : (
          helperText && <p className="text-xs text-light-text-muted/85 mt-0.5">{helperText}</p>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
