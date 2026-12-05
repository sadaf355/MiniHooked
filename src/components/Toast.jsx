import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNotification } from "../hooks";
import { cn } from "../utils/cn";
import { FiCheckCircle, FiAlertCircle, FiAlertTriangle, FiInfo, FiX } from "react-icons/fi";

const toastVariants = {
  initial: { opacity: 0, y: 15, scale: 0.95 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 350, damping: 25 },
  },
  exit: {
    opacity: 0,
    scale: 0.9,
    y: -10,
    transition: { duration: 0.2 },
  },
};

export const ToastItem = ({ id, message, type, onClose }) => {
  const icons = {
    success: <FiCheckCircle className="text-highlight dark:text-sage-soft" size={18} />,
    error: <FiAlertCircle className="text-primary dark:text-blush" size={18} />,
    warning: <FiAlertTriangle className="text-ink dark:text-sand" size={18} />,
    info: <FiInfo className="text-primary" size={18} />,
  };

  const borders = {
    success: "border-highlight/25 bg-sage-soft/95 dark:bg-dark-surface/95",
    error: "border-primary/25 bg-blush/95 dark:bg-dark-surface/95",
    warning: "border-ink/20 bg-sand/95 dark:bg-dark-surface/95",
    info: "border-primary/20 bg-bg-warm/95 dark:bg-dark-surface/95",
  };

  return (
    <motion.div
      layout
      variants={toastVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className={cn(
        "flex items-start gap-3 rounded-2xl border p-4 shadow-md max-w-sm w-full backdrop-blur-md dark:border-dark-border",
        borders[type],
      )}
    >
      <div className="mt-0.5 shrink-0">{icons[type]}</div>
      <div className="flex-1 text-sm font-medium text-light-text-main text-left leading-tight">
        {message}
      </div>
      <button
        onClick={onClose}
        className="text-light-text-muted hover:text-light-text-main rounded-full min-w-11 min-h-11 inline-flex items-center justify-center hover:bg-black/5 dark:hover:bg-[#fbf6ee]/5 cursor-pointer transition-colors -mr-2 -my-2"
        aria-label="Close alert"
      >
        <FiX size={16} />
      </button>
    </motion.div>
  );
};

export const ToastContainer = () => {
  const { toasts, removeToast } = useNotification();

  return (
    <div className="fixed bottom-6 right-6 z-55 flex flex-col gap-3 w-full max-w-sm pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto w-full">
            <ToastItem
              id={toast.id}
              message={toast.message}
              type={toast.type}
              onClose={() => removeToast(toast.id)}
            />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
};
