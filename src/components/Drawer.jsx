import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiX } from "react-icons/fi";
import { cn } from "../utils/cn";

export const Drawer = ({
  isOpen,
  onClose,
  title,
  children,
  placement = "right",
  size = "md",
  closeOnOverlayClick = true,
  className,
}) => {
  useEffect(() => {
    if (isOpen) {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
    } else {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    }
    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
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
          <motion.div
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            onClick={closeOnOverlayClick ? onClose : undefined}
            className="fixed inset-0 bg-walnut/50 backdrop-blur-xs dark:bg-[#1a110b]/70"
            transition={{ duration: 0.25 }}
          />

          <motion.div
            variants={drawerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={cn(
              "fixed top-0 bottom-0 z-50 flex flex-col w-[min(100vw,28rem)] h-dvh max-h-dvh bg-ivory shadow-2xl dark:bg-dark-surface",
              placement === "right" ? "right-0" : "left-0",
              sizes[size],
              placement === "right"
                ? "border-l-2 border-dashed border-cherry/33 dark:border-dark-border"
                : "border-r-2 border-dashed border-cherry/33 dark:border-dark-border",
              className,
            )}
          >
            <div className="flex items-center justify-between px-6 py-5 border-b-2 border-dashed border-cherry/25 dark:border-dark-border">
              <h3 className="text-[22px] font-serif font-bold text-light-text-main">
                {title}
              </h3>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full min-w-11 min-h-11 inline-flex items-center justify-center text-light-text-muted hover:bg-blush-soft hover:text-cherry dark:hover:bg-dark-surface-hover transition-colors cursor-pointer"
                aria-label="Close drawer"
              >
                <FiX size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
