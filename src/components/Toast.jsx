import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNotification } from "../hooks";
import { cn } from "../utils/cn";
import { FiCheckCircle, FiAlertCircle, FiAlertTriangle, FiInfo, FiX } from "react-icons/fi";

const toastVariants = {
  initial: { opacity: 0, y: 12 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.25, ease: "easeOut" },
  },
  exit: {
    opacity: 0,
    y: 8,
    transition: { duration: 0.2, ease: "easeIn" },
  },
};

export const ToastItem = ({ message, type, onClose }) => {
  const icons = {
    success: <FiCheckCircle className="text-blush" size={18} />,
    error: <FiAlertCircle className="text-[#f27a8b]" size={18} />,
    warning: <FiAlertTriangle className="text-oat" size={18} />,
    info: <FiInfo className="text-blush-soft" size={18} />,
  };

  return (
    <motion.div
      layout
      variants={toastVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      role="status"
      className={cn(
        "flex items-center gap-3 rounded-full bg-walnut text-ivory border border-oat/25 px-4 sm:px-5 py-2.5 shadow-xl max-w-[calc(100vw-2rem)] sm:max-w-md w-auto",
      )}
    >
      <div className="shrink-0">{icons[type] || icons.info}</div>
      <div className="text-sm font-medium text-ivory text-left leading-snug">{message}</div>
      <button
        type="button"
        onClick={onClose}
        className="text-oat/80 hover:text-ivory rounded-full min-w-11 min-h-11 inline-flex items-center justify-center hover:bg-ivory/10 cursor-pointer transition-colors -my-2 -mr-2"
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
    <div className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] md:bottom-6 [@media(max-height:480px)]:bottom-4 left-1/2 -translate-x-1/2 z-55 flex flex-col items-center gap-2.5 pointer-events-none px-4 w-full max-w-[calc(100vw-1rem)]">
      <AnimatePresence>
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto">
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
