import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary/50",
  {
    variants: {
      variant: {
        // Primary button - used for main actions
        default:
          "bg-blue-600 text-white shadow-sm hover:bg-blue-700 rounded-full font-medium text-sm",
        // Secondary button - used for secondary actions
        secondary:
          "bg-gray-100 text-gray-900 hover:bg-gray-200 rounded-lg text-sm font-medium border border-gray-200",
        // Outline button - used for less prominent actions
        outline:
          "bg-white text-gray-900 border border-gray-300 hover:bg-gray-50 rounded-lg font-medium text-sm shadow-sm",
        // Ghost button - used for subtle actions
        ghost: "text-gray-700 hover:bg-gray-100 rounded-lg font-medium text-sm",
        // Link button - used for navigation
        link: "text-blue-600 hover:text-blue-800 hover:underline font-medium text-sm p-0 h-auto",
        // Destructive button - used for dangerous actions
        destructive:
          "bg-red-600 text-white hover:bg-red-700 rounded-lg font-medium text-sm",
      },
      size: {
        // Default size - used for most buttons
        default: "h-10 px-4 py-2 text-sm",
        // Small size - used for compact UI
        sm: "h-8 px-3 py-1.5 text-xs rounded-md",
        // Large size - used for prominent CTAs
        lg: "h-12 px-6 py-3 text-base rounded-xl",
        // Icon button - used for icon-only buttons
        icon: "size-9 rounded-full flex items-center justify-center",
        // Small icon - used for small icon-only buttons
        iconSm: "size-8 rounded-md flex items-center justify-center",
      },
      fullWidth: {
        true: "w-full",
        false: "w-auto",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      fullWidth: false,
    },
  }
);

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  fullWidth?: boolean;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

function Button({
  className,
  variant,
  size,
  asChild = false,
  fullWidth,
  isLoading = false,
  leftIcon,
  rightIcon,
  children,
  disabled,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, fullWidth, className }), {
        "opacity-70": isLoading,
      })}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && (
        <span className="mr-2">
          <svg
            className="animate-spin h-4 w-4 text-current"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        </span>
      )}
      {leftIcon && !isLoading && <span className="mr-2">{leftIcon}</span>}
      {children}
      {rightIcon && <span className="ml-2">{rightIcon}</span>}
    </Comp>
  );
}

export { Button, buttonVariants };
