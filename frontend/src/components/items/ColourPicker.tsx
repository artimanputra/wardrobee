"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import type { Colour } from "@/lib/api";

interface ColourPickerProps {
  options: Colour[];
  selected: Colour[];
  onChange: (colours: Colour[]) => void;
  error?: string;
}

const same = (a: Colour, b: Colour) => a.name.toLowerCase() === b.name.toLowerCase();

/** Preset swatches plus a "+" to add a custom named colour. */
export default function ColourPicker({ options, selected, onChange, error }: ColourPickerProps) {
  const [custom, setCustom] = useState<Colour[]>([]);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [hex, setHex] = useState("#C58F96");

  const swatches = [...options, ...custom.filter((c) => !options.some((o) => same(o, c)))];
  const isSelected = (c: Colour) => selected.some((s) => same(s, c));
  const toggle = (c: Colour) => onChange(isSelected(c) ? selected.filter((s) => !same(s, c)) : [...selected, c]);

  const addCustom = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const colour = { name: trimmed.charAt(0).toUpperCase() + trimmed.slice(1), hex: hex.toUpperCase() };
    if (!swatches.some((s) => same(s, colour))) setCustom((c) => [...c, colour]);
    if (!isSelected(colour)) onChange([...selected, colour]);
    setName("");
    setAdding(false);
  };

  return (
    <fieldset>
      <legend className="mb-3 text-xs font-semibold text-ink">Colours *</legend>
      <div className="flex flex-wrap items-center gap-3">
        {swatches.map((c) => (
          <button
            key={c.name}
            type="button"
            onClick={() => toggle(c)}
            aria-pressed={isSelected(c)}
            aria-label={c.name}
            title={c.name}
            className={`h-8 w-8 rounded-full border border-black/10 transition-shadow ${
              isSelected(c) ? "ring-2 ring-rose ring-offset-2" : "hover:ring-1 hover:ring-line hover:ring-offset-2"
            }`}
            style={{ background: c.hex }}
          />
        ))}
        <button
          type="button"
          onClick={() => setAdding((a) => !a)}
          aria-expanded={adding}
          aria-label="Add your own colour"
          className="grid h-8 w-8 place-items-center rounded-full text-ink hover:bg-ivory"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {adding && (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-line bg-ivory p-3">
          <input
            type="color"
            value={hex}
            onChange={(e) => setHex(e.target.value)}
            aria-label="Pick a shade"
            className="h-9 w-9 cursor-pointer rounded border-0 bg-transparent p-0"
          />
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addCustom();
              }
            }}
            placeholder="Name it, e.g. Mustard"
            maxLength={30}
            aria-label="Colour name"
            className="min-w-0 flex-1 rounded-lg border border-line bg-white px-3 py-2 text-xs outline-none focus:border-rose"
          />
          <button
            type="button"
            onClick={addCustom}
            disabled={!name.trim()}
            className="rounded-lg bg-rose px-3 py-2 text-xs font-semibold text-ink disabled:opacity-50"
          >
            Add
          </button>
        </div>
      )}

      {selected.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {selected.map((c) => (
            <li key={c.name}>
              <button
                type="button"
                onClick={() => toggle(c)}
                className="inline-flex items-center gap-1 rounded-full border border-rose/50 bg-blush px-2.5 py-1 text-[11px] text-ink"
                aria-label={`Remove ${c.name}`}
              >
                {c.name} <X className="h-3 w-3" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && <p className="mt-2 text-[11px] text-red-500">{error}</p>}
    </fieldset>
  );
}
