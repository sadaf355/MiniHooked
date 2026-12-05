import React from "react";
import { usePageTitle } from "../hooks/usePageTitle";
import { Link } from "react-router-dom";
import { Button, SectionHeader } from "../components";

export const NotFoundPage = () => {
  usePageTitle("Page not found");
  return (
    <div className="w-full max-w-7xl mx-auto px-6 py-20 flex flex-col items-center justify-center text-center">
      <div className="text-8xl mb-6 animate-bounce">🧶</div>

      <span className="text-xs font-semibold uppercase tracking-widest text-primary mb-2 block">
        404 Lost Loop
      </span>

      <h1 className="text-4xl sm:text-5xl font-serif font-semibold text-light-text-main mb-4">
        Oops! This stitch came undone.
      </h1>

      <p className="text-sm md:text-base text-light-text-muted leading-relaxed max-w-md mb-8">
        We couldn't locate the boutique route you are looking for. It might have slipped off the
        needles or got tangled up.
      </p>

      <Link to="/">
        <Button variant="primary" size="lg">
          Return Home
        </Button>
      </Link>
    </div>
  );
};
export default NotFoundPage;
