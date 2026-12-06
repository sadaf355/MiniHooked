import React from "react";
import { YarnBallIcon } from "./YarnBallIcon";
import { cn } from "../utils/cn";

export const EmptyState = ({
  icon,
  title = "Nothing stitched here yet",
  description = "We couldn't find anything matching your selection.",
  action,
  className,
}) => {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center p-8 md:p-12 rounded-[26px] bg-cream dark:bg-dark-surface knit border-2 border-dashed border-cherry/33 dark:border-[#f27a8b]/35 max-w-md mx-auto my-6",
        className,
      )}
    >
      <div className="mb-4 p-4 rounded-full bg-blush-soft dark:bg-dark-bg shadow-xs inline-flex items-center justify-center text-cherry dark:text-[#f27a8b]">
        {icon || <YarnBallIcon size={40} />}
      </div>
      <h3 className="text-[22px] font-serif italic font-medium text-light-text-main mb-2">
        {title}
      </h3>
      <p className="text-[16px] text-light-text-muted mb-6 leading-relaxed">{description}</p>
      {action && <div className="inline-flex">{action}</div>}
    </div>
  );
};
