
import type { ReactNode } from "react";
import React, { createContext, useContext, useState } from "react";
import { cn } from "~/lib/utils";

interface AccordionContextType {
  activeItems: string[];
  toggleItem: (id: string) => void;
  isItemActive: (id: string) => boolean;
}

const AccordionContext = createContext<
  AccordionContextType | undefined
>(undefined);

const useAccordion = () => {
  const context = useContext(AccordionContext);

  if (!context) {
    throw new Error(
      "Accordion components must be used within an Accordion"
    );
  }

  return context;
};

interface AccordionProps {
  children: ReactNode;
  defaultOpen?: string;
  allowMultiple?: boolean;
  className?: string;
}

export const Accordion: React.FC<AccordionProps> = ({
  children,
  defaultOpen,
  allowMultiple = false,
  className = "",
}) => {
  const [activeItems, setActiveItems] = useState<string[]>(
    defaultOpen ? [defaultOpen] : []
  );

  const toggleItem = (id: string) => {
    setActiveItems((previous) => {
      if (allowMultiple) {
        return previous.includes(id)
          ? previous.filter((item) => item !== id)
          : [...previous, id];
      }

      return previous.includes(id) ? [] : [id];
    });
  };

  const isItemActive = (id: string) =>
    activeItems.includes(id);

  return (
    <AccordionContext.Provider
      value={{ activeItems, toggleItem, isItemActive }}
    >
      <div className={cn("space-y-3", className)}>
        {children}
      </div>
    </AccordionContext.Provider>
  );
};

interface AccordionItemProps {
  id: string;
  children: ReactNode;
  className?: string;
}

export const AccordionItem: React.FC<AccordionItemProps> = ({
  id,
  children,
  className = "",
}) => {
  return (
    <div
      id={id}
      className={cn(
        "overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors duration-200 dark:border-white/10 dark:bg-white/2",
        className
      )}
    >
      {children}
    </div>
  );
};

interface AccordionHeaderProps {
  itemId: string;
  children: ReactNode;
  className?: string;
  icon?: ReactNode;
  iconPosition?: "left" | "right";
}

export const AccordionHeader: React.FC<AccordionHeaderProps> = ({
  itemId,
  children,
  className = "",
  icon,
  iconPosition = "right",
}) => {
  const { toggleItem, isItemActive } = useAccordion();
  const isActive = isItemActive(itemId);

  const contentId = `${itemId}-content`;

  const defaultIcon = (
    <svg
      className={cn(
        "h-5 w-5 shrink-0 text-slate-400 transition-transform duration-300",
        isActive && "rotate-180"
      )}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="m19 9-7 7-7-7"
      />
    </svg>
  );

  return (
    <button
      type="button"
      onClick={() => toggleItem(itemId)}
      aria-expanded={isActive}
      aria-controls={contentId}
      className={cn(
        "flex w-full items-center justify-between gap-4 px-4 py-4 text-left transition-colors duration-200 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-inset sm:px-5 dark:hover:bg-white/4",
        isActive && "bg-slate-50/80 dark:bg-white/3",
        className
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {iconPosition === "left" && (icon || defaultIcon)}
        <div className="min-w-0 flex-1">
          {children}
        </div>
      </div>

      {iconPosition === "right" && (icon || defaultIcon)}
    </button>
  );
};

interface AccordionContentProps {
  itemId: string;
  children: ReactNode;
  className?: string;
}

export const AccordionContent: React.FC<AccordionContentProps> = ({
  itemId,
  children,
  className = "",
}) => {
  const { isItemActive } = useAccordion();
  const isActive = isItemActive(itemId);

  return (
    <div
      id={`${itemId}-content`}
      role="region"
      aria-labelledby={itemId}
      aria-hidden={!isActive}
      className={cn(
        "grid transition-[grid-template-rows] duration-300 ease-in-out",
        isActive ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <div
          className={cn(
            "border-t border-slate-100 px-4 py-5 sm:px-5 dark:border-white/10",
            className
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
