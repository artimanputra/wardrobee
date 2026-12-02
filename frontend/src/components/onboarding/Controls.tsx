import type { ReactNode } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";

export function BackButton({ onClick, children = "Back" }: { onClick: () => void; children?: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-lg border border-line bg-white px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-rose/50 active:scale-[0.98]"
    >
      {children}
    </button>
  );
}

export function NextButton({ onClick, loading, children }: { onClick: () => void; loading?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      aria-busy={loading}
      className="inline-flex items-center gap-2 rounded-lg bg-rose px-5 py-3 text-sm font-semibold text-ink transition-all hover:bg-rose-dark hover:text-white active:scale-[0.98] disabled:opacity-60"
    >
      <ArrowRight className="h-4 w-4" aria-hidden /> {loading ? "Saving…" : children}
    </button>
  );
}

/** Toggleable tile used for style, colour and occasion choices. */
export function ChoiceTile({
  selected,
  onToggle,
  className = "",
  children,
}: {
  selected: boolean;
  onToggle: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      className={`rounded-xl border text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose ${
        selected ? "border-rose/60 bg-blush/70" : "border-transparent bg-ivory hover:border-line"
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function SelectField({
  id,
  label,
  value,
  options,
  onChange,
  placeholder = "Select",
  disabled,
}: {
  id: string;
  label: string;
  value: string | null;
  options: string[];
  onChange: (v: string | null) => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-xs font-semibold text-ink">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value || null)}
          disabled={disabled}
          className={`w-full appearance-none rounded-lg border border-line bg-white px-3.5 py-3 text-sm outline-none focus:border-rose focus:ring-2 focus:ring-rose/20 disabled:cursor-not-allowed disabled:bg-ivory disabled:text-muted ${
            value ? "text-ink" : "text-muted"
          }`}
        >
          <option value="" disabled hidden>
            {placeholder}
          </option>
          {options.map((o) => (
            <option key={o} value={o} className="text-ink">
              {o}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink" aria-hidden />
      </div>
    </div>
  );
}
