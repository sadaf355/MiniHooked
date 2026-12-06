import React from "react";
import { FiInbox } from "react-icons/fi";
import { cn } from "../utils/cn";

export const EmptyState = ({
  icon = <FiInbox size={48} />,
  title = "No items found",
  description = "We couldn't find anything matching your description.",
  action, // A React element (e.g. Button) to prompt action
  className,
}) => {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center p-8 md:p-12 rounded-3xl bg-bg-soft/60 knit dark:bg-dark-surface/60 border-2 border-dashed border-light-border dark:border-dark-border max-w-md mx-auto my-6",
        className,
      )}
    >
      <div className="text-primary mb-4 p-4 rounded-full bg-blush/70 dark:bg-dark-bg shadow-xs">
        {icon}
      </div>
      <h3 className="text-xl font-semibold text-light-text-main font-serif mb-2">{title}</h3>
      <p className="text-sm text-light-text-muted mb-6 leading-relaxed">{description}</p>
      {action && <div className="inline-flex">{action}</div>}
    </div>
  );
};
