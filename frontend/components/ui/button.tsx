import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "md", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center font-medium rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
        variant === "default" && "bg-blue-600 hover:bg-blue-500 text-white",
        variant === "outline" &&
          "border border-gray-700 hover:border-gray-600 text-gray-300 hover:text-white hover:bg-gray-800",
        variant === "ghost" && "text-gray-400 hover:text-white hover:bg-gray-800",
        size === "sm" && "px-3 py-1.5 text-xs",
        size === "md" && "px-4 py-2.5 text-sm",
        size === "lg" && "px-6 py-3.5 text-base",
        className
      )}
      {...props}
    />
  )
);
Button.displayName = "Button";

export { Button };
