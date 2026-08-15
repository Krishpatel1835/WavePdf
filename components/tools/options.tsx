"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function OptionGroup({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2.5 flex items-baseline justify-between">
        <span className="text-sm font-medium">{label}</span>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

export function RadioCards<T extends string>({
  value,
  onChange,
  options,
  className,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; icon?: React.ComponentType<{ className?: string }> }[];
  className?: string;
}) {
  return (
    <div className={cn("grid grid-cols-2 gap-2 sm:grid-cols-3", className)}>
      {options.map((opt) => {
        const Icon = opt.icon;
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              "relative flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-all",
              active
                ? "border-wave-500 bg-wave-500/10 text-wave-700 dark:text-wave-300 shadow-sm"
                : "border-border bg-card text-muted-foreground hover:border-foreground/25 hover:text-foreground"
            )}
          >
            {Icon && <Icon className="size-4" />}
            {opt.label}
            {active && (
              <span className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-wave-600 text-white shadow">
                <Check className="size-3" strokeWidth={3} />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function SliderOption({
  value,
  onChange,
  min,
  max,
  step = 1,
  format = (v) => `${v}`,
}: {
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
  format?: (v: number) => string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-wave-600"
        style={{
          background: `linear-gradient(to right, var(--color-wave-500) ${pct}%, var(--input) ${pct}%)`,
          height: 6,
          borderRadius: 999,
          appearance: "none",
          cursor: "pointer",
        }}
      />
      <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
        <span>{format(min)}</span>
        <span className="font-semibold text-foreground">{format(value)}</span>
        <span>{format(max)}</span>
      </div>
    </div>
  );
}
