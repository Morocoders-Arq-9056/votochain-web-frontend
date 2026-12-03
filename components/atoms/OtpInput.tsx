"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";
import { applyOtpDigit } from "@/lib/ui/otp-code";

type OtpInputProps = {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  className?: string;
};

/**
 * Six-box code entry with positional semantics (see `lib/ui/otp-code`):
 * typing replaces the focused digit, Backspace deletes, pasting
 * distributes, non-digits are ignored.
 */
export function OtpInput({
  value,
  onChange,
  length = 6,
  className,
}: OtpInputProps) {
  const boxes = useRef<Array<HTMLInputElement | null>>([]);

  const digits = Array.from({ length }, (_, i) => value[i] ?? "");

  function focusBox(index: number) {
    boxes.current[index]?.focus();
    boxes.current[index]?.select();
  }

  function handleChange(index: number, raw: string) {
    const { next, advanceTo } = applyOtpDigit(value, index, raw, length);
    if (next !== value) onChange(next);
    if (advanceTo !== null) focusBox(advanceTo);
  }

  function handleKeyDown(index: number, key: string) {
    if (key === "Backspace" && digits[index] === "" && index > 0) {
      onChange(value.slice(0, index - 1) + value.slice(index));
      focusBox(index - 1);
    }
  }

  return (
    <span className={cn("inline-flex w-full gap-1", className)} aria-live="polite">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(node) => {
            boxes.current[index] = node;
          }}
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          aria-label={`Dígito ${index + 1} de ${length}`}
          value={digit}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event.key)}
          className="h-14 min-w-0 flex-1 rounded-field border border-border bg-surface text-center text-2xl font-semibold text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary lg:h-[56px] lg:w-[64px] lg:flex-none"
        />
      ))}
    </span>
  );
}
