"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

interface FilterMenuProps {
  label: string;
  options: { value: string; label: string; swatch?: string }[];
  value: string | null;
  onChange: (v: string | null) => void;
}

/** Small pill that opens a single-choice list, e.g. Colour ⌄. */
export default function FilterMenu({ label, options, value, onChange }: FilterMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const selected = options.find((o) => o.value === value);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[11px] text-ink transition-colors ${
          selected ? "border-rose/60 bg-blush" : "border-transparent bg-ivory hover:border-line"
        }`}
      >
        {selected ? `${label}: ${selected.label}` : label}
        <ChevronDown className="h-3 w-3" aria-hidden />
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label={label}
          className="absolute left-0 top-full z-20 mt-2 max-h-64 min-w-44 overflow-y-auto rounded-xl border border-line bg-white p-1.5 shadow-lg"
        >
          {[{ value: "", label: `Any ${label.toLowerCase()}` }, ...options].map((o) => {
            const active = (value ?? "") === o.value;
            return (
              <li key={o.value || "any"}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onChange(o.value || null);
                    setOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-ink hover:bg-ivory"
                >
                  {"swatch" in o && o.swatch && (
                    <span className="h-3 w-3 rounded-full border border-black/10" style={{ background: o.swatch }} aria-hidden />
                  )}
                  <span className="flex-1">{o.label}</span>
                  {active && <Check className="h-3.5 w-3.5 text-rose" aria-hidden />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
