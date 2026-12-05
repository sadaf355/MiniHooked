import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "../utils/cn";
import { FiChevronDown, FiCheck } from "react-icons/fi";
import { dropdownVariants } from "../animations";

export const Dropdown = ({
  label,
  options = [], // [{ value, label }]
  value,
  onChange,
  placeholder = "Select an option",
  error,
  className,
  wrapperClassName,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const selectedOption = options.find((opt) => opt.value === value);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (optionValue) => {
    if (onChange) {
      onChange(optionValue);
    }
    setIsOpen(false);
  };

  return (
    <div
      className={cn("flex flex-col gap-1.5 w-full text-left relative", wrapperClassName)}
      ref={dropdownRef}
    >
      {label && (
        <label className="text-xs font-semibold uppercase tracking-wider text-light-text-muted">
          {label}
        </label>
      )}

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full min-h-11 rounded-2xl border border-light-border bg-bg-warm/50 px-4 py-3 text-sm text-left flex justify-between items-center text-light-text-main transition-all focus:border-primary focus:bg-bg-warm focus:ring-1 focus:ring-primary dark:bg-dark-surface/50 dark:focus:bg-dark-surface cursor-pointer",
          isOpen && "border-primary bg-bg-warm",
          error && "border-primary focus:border-primary focus:ring-primary",
          className,
        )}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className={cn(!selectedOption && "text-light-text-muted/65")}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="text-light-text-muted"
        >
          <FiChevronDown size={18} />
        </motion.span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.ul
            variants={dropdownVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="absolute left-0 right-0 z-50 mt-1 max-h-60 overflow-auto rounded-2xl border border-light-border bg-bg-warm py-1 shadow-lg dark:bg-dark-surface focus:outline-none"
            style={{ top: "100%" }}
            role="listbox"
          >
            {options.length === 0 ? (
              <li className="px-4 py-2.5 text-sm text-light-text-muted italic">
                No options available
              </li>
            ) : (
              options.map((option) => (
                <li
                  key={option.value}
                  onClick={() => handleSelect(option.value)}
                  className={cn(
                    "relative flex items-center justify-between px-4 py-2.5 text-sm text-light-text-main hover:bg-bg-soft/30 dark:hover:bg-dark-surface-hover/50 cursor-pointer transition-colors",
                    option.value === value && "font-semibold text-primary bg-bg-soft/10",
                  )}
                  role="option"
                  aria-selected={option.value === value}
                >
                  <span>{option.label}</span>
                  {option.value === value && (
                    <span className="text-primary">
                      <FiCheck size={16} />
                    </span>
                  )}
                </li>
              ))
            )}
          </motion.ul>
        )}
      </AnimatePresence>

      {error && <p className="text-xs text-primary mt-0.5">{error}</p>}
    </div>
  );
};
