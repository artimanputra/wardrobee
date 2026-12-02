"use client";

import { useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import { SelectField } from "../onboarding/Controls";
import { api, type Preferences, type PreferencesInput } from "@/lib/api";
import { bottomSizes, colourOptions, fitOptions, occasionOptions, shoeSizes, styleOptions, topSizes } from "@/lib/onboarding";

type Answers = Omit<PreferencesInput, "complete">;

const label = (options: { value: string; label: string }[], value: string) => options.find((o) => o.value === value)?.label ?? value;
const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

function Chips({
  options,
  selected,
  tone,
  editing,
  onToggle,
}: {
  options: { value: string; label: string }[];
  selected: string[];
  tone: "rose" | "sage";
  editing: boolean;
  onToggle: (v: string) => void;
}) {
  const on = tone === "rose" ? "border-rose/60 bg-blush" : "border-sage-dark/30 bg-sage";
  const shown = editing ? options : options.filter((o) => selected.includes(o.value));
  if (!shown.length) return <p className="text-xs text-muted">None chosen yet.</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {shown.map((o) =>
        editing ? (
          <button
            key={o.value}
            type="button"
            aria-pressed={selected.includes(o.value)}
            onClick={() => onToggle(o.value)}
            className={`rounded-full border px-3 py-1.5 text-[11px] text-ink ${selected.includes(o.value) ? on : "border-line bg-white hover:border-rose/40"}`}
          >
            {o.label}
          </button>
        ) : (
          <span key={o.value} className={`rounded-full border px-3 py-1.5 text-[11px] text-ink ${on}`}>
            {o.label}
          </span>
        ),
      )}
    </div>
  );
}

export default function FashionPreferences() {
  const [saved, setSaved] = useState<Preferences | null>(null);
  const [draft, setDraft] = useState<Answers | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    api
      .getPreferences()
      .then(setSaved)
      .catch(() => setMessage("Couldn’t load your preferences."));
  }, []);

  if (!saved) return <p className="mt-5 text-xs text-muted">{message ?? "Loading…"}</p>;

  const editing = draft !== null;
  const view: Answers = draft ?? saved;
  const set = (patch: Partial<Answers>) => setDraft((d) => d && { ...d, ...patch });

  const sizes = [
    view.top_size && `Top ${view.top_size}`,
    view.bottom_size && `Bottom ${view.bottom_size}`,
    view.shoe_size && `Shoes ${view.shoe_size}`,
    view.height_cm && `${view.height_cm} cm`,
    view.fit && `${label(fitOptions, view.fit)} fit`,
  ].filter(Boolean);

  const save = async () => {
    if (!draft) return;
    setBusy(true);
    try {
      setSaved(await api.savePreferences(draft));
      setDraft(null);
      setMessage("Preferences saved. Your stylist will use them next time.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Couldn’t save your preferences.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setMessage(null);
          setDraft(
            editing
              ? null
              : {
                  styles: saved.styles,
                  colours: saved.colours,
                  occasions: saved.occasions,
                  top_size: saved.top_size,
                  bottom_size: saved.bottom_size,
                  shoe_size: saved.shoe_size,
                  height_cm: saved.height_cm,
                  fit: saved.fit,
                },
          );
        }}
        className="absolute right-5 top-6 inline-flex items-center gap-1 text-xs text-rose hover:text-rose-dark sm:right-7 sm:top-8"
      >
        {editing ? "Cancel" : "Edit"} {!editing && <Pencil className="h-3 w-3" aria-hidden />}
      </button>

      <div className="mt-5 space-y-4">
        {editing && <p className="text-xs font-semibold text-ink">Styles</p>}
        <Chips options={styleOptions} selected={view.styles} tone="rose" editing={editing} onToggle={(v) => set({ styles: toggle(view.styles, v) })} />
        {editing && <p className="text-xs font-semibold text-ink">Colours</p>}
        <Chips options={colourOptions} selected={view.colours} tone="sage" editing={editing} onToggle={(v) => set({ colours: toggle(view.colours, v) })} />

        {editing ? (
          <>
            <p className="text-xs font-semibold text-ink">Occasions</p>
            <Chips options={occasionOptions} selected={view.occasions} tone="rose" editing onToggle={(v) => set({ occasions: toggle(view.occasions, v) })} />
            <div className="grid gap-4 pt-2 sm:grid-cols-2">
              <SelectField id="pref-top" label="Top size" value={view.top_size} options={topSizes} onChange={(v) => set({ top_size: v })} />
              <SelectField id="pref-bottom" label="Bottom size" value={view.bottom_size} options={bottomSizes} onChange={(v) => set({ bottom_size: v })} />
              <SelectField id="pref-shoe" label="Shoe size" value={view.shoe_size} options={shoeSizes} onChange={(v) => set({ shoe_size: v })} />
              <div>
                <label htmlFor="pref-height" className="mb-2 block text-xs font-semibold text-ink">
                  Height (cm)
                </label>
                <input
                  id="pref-height"
                  type="number"
                  min={100}
                  max={230}
                  value={view.height_cm ?? ""}
                  onChange={(e) => set({ height_cm: e.target.value ? Number(e.target.value) : null })}
                  className="w-full rounded-lg border border-line px-3.5 py-3 text-sm text-ink outline-none focus:border-rose"
                />
              </div>
            </div>
            <p className="text-xs font-semibold text-ink">Fit</p>
            <Chips
              options={fitOptions}
              selected={view.fit ? [view.fit] : []}
              tone="rose"
              editing
              onToggle={(v) => set({ fit: view.fit === v ? null : v })}
            />
            <button
              type="button"
              onClick={save}
              disabled={busy}
              className="rounded-lg bg-rose px-5 py-2.5 text-sm font-semibold text-ink hover:bg-rose-dark hover:text-white disabled:opacity-60"
            >
              {busy ? "Saving…" : "Save Preferences"}
            </button>
          </>
        ) : (
          <>
            <p className="pt-1 text-xs text-muted">Sizes & fit · {sizes.length ? sizes.join(" · ") : "Not added"}</p>
            <p className="text-xs text-muted">
              Common occasions · {view.occasions.length ? view.occasions.map((o) => label(occasionOptions, o)).join(" · ") : "Not added"}
            </p>
          </>
        )}
        {message && <p className="text-xs text-sage-dark">{message}</p>}
      </div>
    </>
  );
}
