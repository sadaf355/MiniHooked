import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiX } from "react-icons/fi";
import { cn } from "../utils/cn";

export const Modal = ({
  isOpen,
  onClose,
  title,
  children,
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
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  };

  const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  };

  const modalVariants = {
    hidden: { opacity: 0, scale: 0.96, y: 12 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { duration: 0.25, ease: "easeOut" },
    },
    exit: {
      opacity: 0,
      scale: 0.96,
      y: 8,
      transition: { duration: 0.18, ease: "easeIn" },
    },
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            onClick={closeOnOverlayClick ? onClose : undefined}
            className="fixed inset-0 bg-walnut/50 backdrop-blur-sm dark:bg-[#1a110b]/70"
            transition={{ duration: 0.25 }}
          />

          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={cn(
              "relative w-full max-w-[94vw] max-h-[90dvh] flex flex-col overflow-hidden rounded-[26px] bg-cream p-4 sm:p-6 shadow-2xl border-2 border-dashed border-cherry/33 dark:bg-dark-surface dark:border-dark-border",
              sizes[size],
              className,
            )}
          >
            <div className="flex items-center justify-between gap-3 border-b-2 border-dashed border-cherry/20 pb-3 sm:pb-4 mb-3 sm:mb-4 dark:border-dark-border shrink-0">
              {title && (
                <h3 className="text-[20px] sm:text-[22px] font-serif font-bold text-light-text-main min-w-0 break-words">
                  {title}
                </h3>
              )}
              <button
                type="button"
                onClick={onClose}
                className="rounded-full min-w-11 min-h-11 shrink-0 inline-flex items-center justify-center text-light-text-muted hover:bg-blush-soft hover:text-cherry dark:hover:bg-dark-surface-hover transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <FiX size={18} />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-1">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
