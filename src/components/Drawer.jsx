import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiX } from "react-icons/fi";
import { cn } from "../utils/cn";

export const Drawer = ({
  isOpen,
  onClose,
  title,
  children,
  placement = "right", // left, right
  size = "md", // sm (300px), md (400px), lg (600px), full
  closeOnOverlayClick = true,
  className,
}) => {
  // Lock body scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  const sizes = {
    sm: "max-w-xs",
    md: "max-w-md",
    lg: "max-w-xl",
    full: "max-w-full",
  };

  const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  };

  const drawerVariants = {
    hidden: { x: placement === "right" ? "100%" : "-100%" },
    visible: {
      x: 0,
      transition: { type: "spring", damping: 28, stiffness: 240 },
    },
    exit: {
      x: placement === "right" ? "100%" : "-100%",
      transition: { ease: "easeInOut", duration: 0.25 },
    },
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <motion.div
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            onClick={closeOnOverlayClick ? onClose : undefined}
            className="fixed inset-0 bg-neutral-900/40 backdrop-blur-xs dark:bg-black/60"
            transition={{ duration: 0.3 }}
          />

          {/* Drawer Sheet */}
          <motion.div
            variants={drawerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={cn(
              "fixed top-0 bottom-0 z-50 flex flex-col w-full h-full bg-bg-warm shadow-2xl dark:bg-dark-surface",
              placement === "right" ? "right-0" : "left-0",
              sizes[size],
              placement === "right"
                ? "border-l border-light-border dark:border-dark-border"
                : "border-r border-light-border dark:border-dark-border",
              className,
            )}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-light-border dark:border-dark-border">
              <h3 className="text-lg font-semibold tracking-wide text-light-text-main font-serif">
                {title}
              </h3>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full min-w-11 min-h-11 inline-flex items-center justify-center text-light-text-muted hover:bg-bg-soft/40 hover:text-light-text-main dark:hover:bg-dark-surface-hover/50 transition-colors cursor-pointer"
                aria-label="Close drawer"
              >
                <FiX size={20} />
              </button>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto px-6 py-4">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
