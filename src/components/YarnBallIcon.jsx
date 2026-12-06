import React from "react";
import { cn } from "../utils/cn";

export const YarnBallIcon = ({ size = 34, className }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      {/* Yarn tail */}
      <path
        d="M27.5 27.5C30.5 29.5 32.8 28.2 34 30.8"
        stroke="var(--color-cherry)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Cherry yarn ball body */}
      <circle cx="17" cy="17" r="14" fill="var(--color-cherry)" />
      {/* Three curved ivory stitch lines */}
      <path
        d="M6.8 13.5C12.2 10.2 19.6 10.2 26.2 14.5"
        stroke="var(--color-ivory)"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M5.6 18.8C12 15.2 20.8 16.5 27.6 20.6"
        stroke="var(--color-ivory)"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M11.5 26.2C14.8 19.5 18.8 14.2 22.8 6.4"
        stroke="var(--color-ivory)"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
};

export default YarnBallIcon;
