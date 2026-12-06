import React from "react";
import { cn } from "../utils/cn";

export const SectionHeader = ({
  title,
  accent,
  subtitle,
  action,
  align = "left",
  className,
}) => {
  return (
    <div
      className={cn(
        "flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 md:mb-12",
        align === "center" && "text-center md:flex-col md:items-center md:justify-center md:text-center",
        className,
      )}
    >
      <div className={cn(align === "center" && "mx-auto max-w-2xl")}>
        <h2 className="font-serif font-bold text-light-text-main leading-tight">
          {title}
          {accent && (
            <>
              {" "}
              <span className="it">{accent}</span>
            </>
          )}
        </h2>
        {subtitle && (
          <p className="text-[17px] text-light-text-muted mt-3 max-w-xl mx-auto leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className={cn("shrink-0", align === "center" && "mt-1")}>{action}</div>}
    </div>
  );
};
