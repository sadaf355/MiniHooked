import React from "react";
import { cn } from "../utils/cn";

export const YarnBallIcon = ({ size = 34, className }) => {
  const hasResponsiveSize = className && /\b(?:w-|h-)/.test(className);
  return (
    <img
      src="/logo-mark.png"
      alt=""
      width={size}
      height={size}
      aria-hidden="true"
      className={cn("shrink-0 object-contain", className)}
      style={hasResponsiveSize ? undefined : { width: size, height: size }}
    />
  );
};

export default YarnBallIcon;
