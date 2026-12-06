import React from "react";
import { cn } from "../utils/cn";

export const StitchDivider = ({ className }) => {
  return (
    <div aria-hidden="true" className={cn("max-w-7xl mx-auto w-full px-6 md:px-10", className)}>
      <div className="relative flex items-center justify-center py-2">
        <div className="w-full border-t-2 border-dashed border-light-border dark:border-dark-border rounded-full" />
        <span className="absolute inline-flex items-center gap-1.5 px-3 bg-bg-warm dark:bg-dark-bg">
          <span className="w-1.5 h-1.5 rounded-full bg-primary/50" />
          <span className="w-2.5 h-1 rounded-full bg-highlight/50" />
          <span className="w-1.5 h-1.5 rounded-full bg-primary/50" />
        </span>
      </div>
    </div>
  );
};

export default StitchDivider;
