import React from "react";
import { Link } from "react-router-dom";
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
        "group block text-center rounded-t-[999px] rounded-b-[28px]",
        className,
      )}
    >
      <div className="rounded-t-[999px] rounded-b-[28px] outline-[3px] outline-dashed outline-cherry dark:outline-[#f27a8b] outline-offset-[6px] transition-all duration-400 group-hover:-rotate-3 group-hover:outline-offset-[10px] group-focus-visible:-rotate-3 group-focus-visible:outline-offset-[10px]">
        <ArchImage
          src={category.image}
          alt={category.name}
          label={category.name}
          aspect="3/4"
        />
      </div>

      <div className="pt-5 px-1">
        <h3 className="text-[19px] md:text-[22px] font-serif font-bold text-light-text-main group-hover:text-cherry dark:group-hover:text-[#f27a8b] transition-colors leading-tight">
          {category.name}
        </h3>
        {hasKnownCount && (
          <p className="text-sm text-light-text-muted mt-0.5">
            {count} {count === 1 ? "piece" : "pieces"}
          </p>
        )}
      </div>
    </Link>
  );
};

export default CategoryTile;
