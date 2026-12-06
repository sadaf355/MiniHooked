import React from "react";
import { cn } from "../utils/cn";

export const ProductCardSkeleton = ({ className }) => (
  <div className={cn("flex flex-col h-full animate-pulse", className)} aria-hidden="true">
    <div className="aspect-[4/5] w-full rounded-3xl bg-bg-soft dark:bg-dark-surface" />
    <div className="pt-3.5 space-y-2 flex-1">
      <div className="h-3 w-16 rounded-full bg-bg-soft dark:bg-dark-surface" />
      <div className="h-5 w-4/5 rounded-full bg-bg-soft dark:bg-dark-surface" />
      <div className="h-4 w-24 rounded-full bg-bg-soft dark:bg-dark-surface" />
    </div>
    <div className="mt-3 h-11 w-full rounded-full bg-bg-soft dark:bg-dark-surface" />
  </div>
);

export const CategoryTileSkeleton = ({ className }) => (
  <div className={cn("flex flex-col items-center animate-pulse", className)} aria-hidden="true">
    <div className="w-full aspect-[3/4] rounded-t-[999px] rounded-b-3xl bg-bg-soft dark:bg-dark-surface" />
    <div className="mt-4 h-5 w-28 rounded-full bg-bg-soft dark:bg-dark-surface" />
    <div className="mt-1.5 h-3 w-16 rounded-full bg-bg-soft dark:bg-dark-surface" />
    <div className="mt-2 h-4 w-20 rounded-full bg-bg-soft dark:bg-dark-surface" />
  </div>
);

export const ProductGridSkeleton = ({ count = 4, colsClass = "grid-cols-2 lg:grid-cols-4" }) => (
  <div className={cn("grid gap-5 md:gap-6", colsClass)}>
    {Array.from({ length: count }).map((_, idx) => (
      <ProductCardSkeleton key={idx} />
    ))}
  </div>
);

export const CategoryGridSkeleton = ({ count = 4 }) => (
  <div className="flex flex-wrap justify-center gap-6 md:gap-8">
    {Array.from({ length: count }).map((_, idx) => (
      <CategoryTileSkeleton
        key={idx}
        className="w-[calc(50%-0.75rem)] md:w-[calc(33.333%-1.334rem)] lg:w-[calc(25%-1.5rem)]"
      />
    ))}
  </div>
);
