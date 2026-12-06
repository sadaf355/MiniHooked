import React from "react";
import { cn } from "../utils/cn";

export const StitchDivider = ({ className }) => {
  return (
    <div aria-hidden="true" className={cn("site-container", className)}>
      <div className="relative flex items-center justify-center py-2">
        <div className="w-full border-t-[2px] border-dashed border-cherry/33 dark:border-[#f27a8b]/35 rounded-full" />
        <span className="absolute inline-flex items-center gap-1.5 px-3 bg-bg-warm dark:bg-dark-bg">
          <span className="w-1.5 h-1.5 rounded-full bg-cherry/65" />
          <span className="w-2.5 h-1 rounded-full bg-sage" />
          <span className="w-1.5 h-1.5 rounded-full bg-cherry/65" />
        </span>
      </div>
    </div>
  );
};

export default StitchDivider;
