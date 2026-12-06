import React from "react";
import { usePageTitle } from "../hooks/usePageTitle";
import { Link } from "react-router-dom";
import { Button, YarnBallIcon } from "../components";

export const NotFoundPage = () => {
  usePageTitle("Page not found");
  return (
    <div className="site-container py-20 flex flex-col items-center justify-center text-center">
      <div className="w-full max-w-lg rounded-[26px] border-2 border-dashed border-cherry/33 dark:border-dark-border bg-cream dark:bg-dark-surface p-10 flex flex-col items-center">
        <div className="mb-5 p-4 rounded-full bg-blush-soft dark:bg-dark-bg">
          <YarnBallIcon size={56} />
        </div>

        <span className="text-xs font-bold uppercase tracking-widest text-cherry dark:text-[#f27a8b] mb-2 block">
          404 · Dropped Stitch
        </span>

        <h1 className="text-3xl sm:text-4xl font-serif italic font-medium text-light-text-main mb-4">
          Oops! This stitch came undone.
        </h1>

        <p className="text-[17px] text-light-text-muted leading-relaxed mb-8">
          We couldn't find that page. Let's wind the yarn back to the shop.
        </p>

        <Link to="/">
          <Button variant="primary" size="lg">
            Return Home
          </Button>
        </Link>
      </div>
    </div>
  );
};
export default NotFoundPage;
