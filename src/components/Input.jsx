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
      rows = 4,
      ...props
    },
    ref,
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const isTextArea = type === "textarea";
    const isPassword = type === "password";
    const inputType = isPassword ? (showPassword ? "text" : "password") : type;

    const inputBaseStyles =
      "w-full min-h-11 rounded-[14px] border-2 border-walnut/20 dark:border-dark-border bg-white dark:bg-dark-surface px-4 py-2.5 text-[16px] text-light-text-main transition-colors placeholder:text-light-text-muted/70 focus:border-cherry dark:focus:border-[#f27a8b] focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed";

    return (
      <div className={cn("flex flex-col gap-1.5 w-full text-left", wrapperClassName)}>
        {label && (
          <label className="text-xs font-bold uppercase tracking-wider text-light-text-muted">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {iconLeft && (
            <div className="absolute left-4 text-light-text-muted pointer-events-none">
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
                error && "border-cherry focus:border-cherry",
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
                error && "border-cherry focus:border-cherry",
                className,
              )}
              {...props}
            />
          )}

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
              <div className="absolute right-4 text-light-text-muted pointer-events-none">
                {iconRight}
              </div>
            )
          )}
        </div>

        {error ? (
          <p className="text-xs font-semibold text-cherry dark:text-[#f27a8b] mt-0.5">{error}</p>
        ) : (
          helperText && <p className="text-xs text-light-text-muted mt-0.5">{helperText}</p>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
