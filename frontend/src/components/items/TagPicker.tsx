"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

interface TagPickerProps {
  label: string;
  options: string[];
  selected: string[];
  onChange: (tags: string[]) => void;
}

/** Selectable chips plus "Add tag" for the user's own occasions. */
export default function TagPicker({ label, options, selected, onChange }: TagPickerProps) {
  const [custom, setCustom] = useState<string[]>([]);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");

  const all = [...options, ...custom.filter((c) => !options.includes(c))];
  const toggle = (t: string) => onChange(selected.includes(t) ? selected.filter((s) => s !== t) : [...selected, t]);

  const add = () => {
    const tag = draft.trim();
    setDraft("");
    setAdding(false);
    if (!tag) return;
    const existing = all.find((t) => t.toLowerCase() === tag.toLowerCase());
    if (!existing) setCustom((c) => [...c, tag]);
    if (!selected.includes(existing ?? tag)) onChange([...selected, existing ?? tag]);
  };

  return (
    <fieldset>
      <legend className="mb-3 text-xs font-semibold text-ink">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {all.map((t) => {
          const on = selected.includes(t);
          return (
            <button
              key={t}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(t)}
              className={`rounded-full border px-3 py-1.5 text-[11px] text-ink transition-colors ${
                on ? "border-rose/60 bg-blush" : "border-transparent bg-ivory hover:border-line"
              }`}
            >
              {t}
            </button>
          );
        })}
        {adding ? (
          <input
            autoFocus
            value={draft}
            maxLength={40}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={add}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add();
              }
              if (e.key === "Escape") setAdding(false);
            }}
            placeholder="e.g. Gym"
            aria-label="New occasion"
            className="w-28 rounded-full border border-rose/50 bg-white px-3 py-1.5 text-[11px] outline-none"
          />
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="inline-flex items-center gap-1 rounded-full bg-ivory px-3 py-1.5 text-[11px] text-ink hover:bg-blush/60"
          >
            Add tag <Plus className="h-3 w-3" aria-hidden />
          </button>
        )}
      </div>
    </fieldset>
  );
}
