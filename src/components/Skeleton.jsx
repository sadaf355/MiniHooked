import React from "react";
import { cn } from "../utils/cn";

export const ProductCardSkeleton = ({ className }) => (
  <div className={cn("flex flex-col h-full animate-pulse", className)} aria-hidden="true">
    <div className="aspect-square w-full rounded-[20px] bg-oat/70 dark:bg-dark-surface" />
    <div className="pt-3.5 space-y-2 flex-1">
      <div className="h-5 w-4/5 rounded-full bg-oat/70 dark:bg-dark-surface" />
      <div className="h-3.5 w-24 rounded-full bg-oat/60 dark:bg-dark-surface" />
    </div>
    <div className="mt-3.5 h-11 w-full rounded-full bg-oat/70 dark:bg-dark-surface" />
  </div>
);

export const CategoryTileSkeleton = ({ className }) => (
  <div className={cn("flex flex-col items-center animate-pulse", className)} aria-hidden="true">
    <div className="w-full aspect-[3/4] rounded-t-[999px] rounded-b-[28px] bg-oat/70 dark:bg-dark-surface" />
    <div className="mt-5 h-5 w-28 rounded-full bg-oat/70 dark:bg-dark-surface" />
  </div>
);

export const ProductGridSkeleton = ({
  count = 4,
  colsClass = "grid-cols-2 lg:grid-cols-4",
  className,
}) => (
  <div className={cn("grid gap-x-6 gap-y-10", colsClass, className)}>
    {Array.from({ length: count }).map((_, idx) => (
      <ProductCardSkeleton key={idx} />
    ))}
  </div>
);

export const CategoryGridSkeleton = ({ count = 4 }) => (
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
    {Array.from({ length: count }).map((_, idx) => (
      <CategoryTileSkeleton key={idx} />
    ))}
  </div>
);
