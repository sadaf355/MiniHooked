import React from "react";
import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import { ArchImage } from "./ArchImage";
import { cn } from "../utils/cn";

export const CategoryTile = ({ category, count, className }) => {
  const pathId = category.slug || category.id;
  const to = category.slug === "custom-orders" ? "/custom-order" : `/category/${pathId}`;
  const hasKnownCount = typeof count === "number";

  return (
    <Link
      to={to}
      className={cn(
        "group block text-center focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-4 rounded-t-[999px] rounded-b-3xl",
        className,
      )}
    >
      <div className="relative">
        {/* Thin terracotta outline arch offset 8px behind on hover/focus */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 translate-x-2 translate-y-2 rounded-t-[999px] rounded-b-3xl border-[1.5px] border-primary/80 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
        />

        <div className="relative z-10">
          <ArchImage
            src={category.image}
            alt={category.name}
            label={category.name}
            aspect="3/4"
            imgClassName="group-hover:scale-105 group-focus-visible:scale-105"
          />
        </div>
      </div>

      <div className="pt-4 px-1">
        <h3 className="text-lg md:text-xl font-serif font-normal text-light-text-main group-hover:text-primary group-focus-visible:text-primary transition-colors">
          {category.name}
        </h3>
        {hasKnownCount && (
          <p className="text-xs text-light-text-muted mt-0.5">
            {count} {count === 1 ? "piece" : "pieces"}
          </p>
        )}
        <span className="inline-flex items-center justify-center gap-1 mt-1.5 text-sm font-bold text-primary">
          Shop now <FiArrowRight size={14} className="transition-transform duration-200 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
};

export default CategoryTile;
