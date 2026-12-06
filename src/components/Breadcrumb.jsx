import React from "react";
import { Link } from "react-router-dom";
import { FiChevronRight } from "react-icons/fi";
import { cn } from "../utils/cn";

export const Breadcrumb = ({ items = [], className }) => {
  if (items.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className={cn("text-sm py-2", className)}>
      <ol className="inline-flex items-center space-x-1 md:space-x-2 flex-wrap">
        <li className="inline-flex items-center">
          <Link
            to="/"
            className="inline-flex items-center text-light-text-muted hover:text-cherry dark:hover:text-[#f27a8b] transition-colors text-xs font-bold uppercase tracking-wider"
          >
            Home
          </Link>
        </li>

        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li key={index} className="inline-flex items-center">
              <FiChevronRight className="text-light-text-muted/60 mx-1 md:mx-2" size={12} />
              {isLast ? (
                <span
                  className="text-xs font-bold uppercase tracking-wider text-light-text-main"
                  aria-current="page"
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  to={item.path}
                  className="text-xs font-bold uppercase tracking-wider text-light-text-muted hover:text-cherry dark:hover:text-[#f27a8b] transition-colors"
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
