import { cn } from "@/lib/utils";
import React from "react";

interface ToastProps {
  message: string;
  type?: "success" | "error" | "info";
  className?: string;
}

export const Toast: React.FC<ToastProps> = ({
  message,
  type = "info",
  className,
}) => {
  const baseStyles = "fixed bottom-4 right-4 p-4 rounded-md shadow-lg max-w-xs";
  const typeStyles = {
    success: "bg-green-500 text-white",
    error: "bg-red-500 text-white",
    info: "bg-blue-500 text-white",
  };

  return (
    <div className={cn(baseStyles, typeStyles[type], className)}>{message}</div>
  );
};
