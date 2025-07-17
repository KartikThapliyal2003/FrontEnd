"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { forwardRef, useRef, useState } from "react";

interface OtpInputProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  label?: string;
  error?: string;
  disabled?: boolean;
}

export const OtpInput = forwardRef<HTMLDivElement, OtpInputProps>(
  ({ length = 6, value, onChange, label, error, disabled }, ref) => {
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
    const [focusedIndex, setFocusedIndex] = useState<number>(-1);

    const handleChange = (index: number, digit: string) => {
      if (digit.length > 1) return;
      
      const newValue = value.split("");
      newValue[index] = digit;
      const newOtp = newValue.join("");
      onChange(newOtp);

      // Move to next input if digit entered
      if (digit && index < length - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
      if (e.key === "Backspace" && !value[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    };

    const handlePaste = (e: React.ClipboardEvent) => {
      e.preventDefault();
      const pastedData = e.clipboardData.getData("text/plain").slice(0, length);
      if (/^\d+$/.test(pastedData)) {
        onChange(pastedData.padEnd(length, ""));
      }
    };

    return (
      <div ref={ref} className="grid gap-2">
        {label && <Label>{label}</Label>}
        <div className="flex gap-2 justify-center">
          {Array.from({ length }, (_, index) => (
            <Input
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={1}
              value={value[index] || ""}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              onFocus={() => setFocusedIndex(index)}
              onBlur={() => setFocusedIndex(-1)}
              disabled={disabled}
              className={cn(
                "w-12 h-12 text-center text-lg font-semibold",
                focusedIndex === index && "ring-2 ring-primary"
              )}
            />
          ))}
        </div>
        {error && <p className="text-sm text-red-500 text-center">{error}</p>}
      </div>
    );
  }
);

OtpInput.displayName = "OtpInput"; 