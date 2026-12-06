import React, { useState, useEffect } from "react";
import { cn } from "../utils/cn";

export const ArchImage = ({
  src,
  alt = "",
  label = "",
  aspect = "3/4", // "3/4" | "4/5"
  width = aspect === "4/5" ? 1000 : 900,
  height = aspect === "4/5" ? 1250 : 1200,
  eager = false,
  className,
  imgClassName,
}) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const initial = (label || alt || "M").trim().slice(0, 1).toUpperCase();
  const aspectClass = aspect === "4/5" ? "aspect-[4/5]" : "aspect-[3/4]";

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-t-[999px] rounded-b-3xl bg-blush knit dark:bg-dark-surface",
        aspectClass,
        className,
      )}
    >
      {src && !hasError ? (
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onError={() => setHasError(true)}
          className={cn(
            "h-full w-full object-cover object-center transition-transform duration-500 ease-out",
            imgClassName,
          )}
        />
      ) : (
        <div
          className="h-full w-full grid place-items-center bg-blush knit dark:bg-dark-surface text-4xl md:text-5xl font-serif text-ink/75 dark:text-blush select-none"
          aria-label={alt || `${label || "Category"} placeholder`}
        >
          {initial}
        </div>
      )}
    </div>
  );
};

export default ArchImage;
