"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { forwardRef } from "react";

interface PhoneInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const PhoneInput = forwardRef<HTMLInputElement, PhoneInputProps>(
  ({ className, label, error, ...props }, ref) => {
    return (
      <div className="grid gap-2">
        {label && <Label htmlFor="phone">{label}</Label>}
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
            +91
          </div>
          <Input
            {...props}
            ref={ref}
            type="tel"
            id="phone"
            className={cn("pl-12", className)}
            placeholder="9876543210"
            maxLength={10}
          />
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
      </div>
    );
  }
);

PhoneInput.displayName = "PhoneInput"; 