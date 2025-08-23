import { cn } from "@/lib/utils";
import React, { TextareaHTMLAttributes } from "react";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const Textarea: React.FC<TextareaProps> = ({
  className,
  error,
  ...props
}) => {
  const baseStyles =
    "block w-full rounded-md border-0 py-2 px-3 text-gray-900 shadow-sm ring-1 ring-inset placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-blue-600 sm:text-sm sm:leading-6";
  const errorStyles = error
    ? "ring-red-500 focus:ring-red-500"
    : "ring-gray-300";

  return (
    <textarea className={cn(baseStyles, errorStyles, className)} {...props} />
  );
};
