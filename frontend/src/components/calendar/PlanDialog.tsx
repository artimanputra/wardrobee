"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Check, Trash2, X } from "lucide-react";
import { api, apiUrl, type Outfit, type Plan } from "@/lib/api";
import { formatLong, formatTime } from "@/lib/dates";
import { MAIN_ROLES } from "@/lib/outfits";

/** First main garment's image, used as an outfit's thumbnail. */
export function outfitThumb(outfit: Outfit): string | null {
  const piece = outfit.items.find((p) => MAIN_ROLES.has(p.item_role)) ?? outfit.items[0];
  return piece ? apiUrl(piece.image_url) : null;
}

interface PlanDialogProps {
  date: string;
  plans: Plan[];
  outfits: Outfit[];
  /** Pre-selected from the collection strip or "Change Outfit". */
  initialOutfitId?: string | null;
  /** When set, the form edits this plan instead of adding a new one. */
  editing?: Plan | null;
  onClose: () => void;
  onChanged: () => void;
}

export default function PlanDialog({ date, plans, outfits, initialOutfitId, editing, onClose, onChanged }: PlanDialogProps) {
  const [outfitId, setOutfitId] = useState<string | null>(editing?.outfit.id ?? initialOutfitId ?? null);
  const [eventName, setEventName] = useState(editing?.event_name ?? "");
  const [eventTime, setEventTime] = useState(editing?.event_time?.slice(0, 5) ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dialog = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dialog.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      onChanged();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!outfitId) return setError("Choose one of your saved outfits.");
    const body = { outfit_id: outfitId, event_name: eventName.trim() || null, event_time: eventTime || null };
    const ok = await run(() => (editing ? api.updatePlan(editing.id, body) : api.createPlan({ ...body, plan_date: date })));
    if (ok) onClose();
  };

  const others = plans.filter((p) => p.id !== editing?.id);

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/30 sm:items-center sm:p-6" onClick={onClose}>
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="plan-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 outline-none sm:max-w-xl sm:rounded-2xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-rose">{editing ? "Change outfit" : "Plan an outfit"}</p>
            <h2 id="plan-title" className="mt-2 font-serif text-2xl text-ink">
              {formatLong(date)}
            </h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-md p-1.5 text-muted hover:bg-ivory hover:text-ink">
            <X className="h-5 w-5" />
          </button>
        </div>

        {others.length > 0 && (
          <ul className="mt-5 space-y-2">
            {others.map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-xl border border-line bg-ivory/60 p-3">
                {outfitThumb(p.outfit) && (
                  // eslint-disable-next-line @next/next/no-img-element -- private, auth-checked API image
                  <img src={outfitThumb(p.outfit)!} alt="" className="h-10 w-10 shrink-0 object-contain mix-blend-multiply" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-ink">{p.outfit.name}</p>
                  <p className="mt-0.5 truncate text-[11px] text-muted">
                    {[p.event_name, formatTime(p.event_time)].filter(Boolean).join(" · ") || "No event details"}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => run(() => api.updatePlan(p.id, { is_worn: !p.is_worn }))}
                  aria-pressed={p.is_worn}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] ${
                    p.is_worn ? "bg-sage text-sage-dark" : "border border-line text-ink hover:border-rose/50"
                  }`}
                >
                  <Check className="h-3 w-3" aria-hidden /> {p.is_worn ? "Worn" : "Mark worn"}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => run(() => api.deletePlan(p.id))}
                  aria-label={`Remove ${p.outfit.name} from this day`}
                  className="rounded-md p-1.5 text-muted hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {outfits.length === 0 ? (
          <div className="mt-6 rounded-xl bg-ivory p-5 text-center">
            <p className="text-sm text-ink">You don’t have any saved outfits yet.</p>
            <Link href="/outfit-ideas" className="mt-3 inline-block rounded-lg bg-rose px-4 py-2.5 text-xs font-semibold text-ink">
              Find My Outfits
            </Link>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-6">
            <fieldset>
              <legend className="text-xs font-semibold text-ink">{others.length ? "Add another outfit" : "Choose a saved outfit"}</legend>
              <div role="radiogroup" className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                {outfits.map((o) => {
                  const on = outfitId === o.id;
                  const thumb = outfitThumb(o);
                  return (
                    <button
                      key={o.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setOutfitId(o.id)}
                      className={`rounded-xl border p-2 text-left transition-colors ${on ? "border-rose/60 bg-blush" : "border-line hover:border-rose/40"}`}
                    >
                      <span className="block aspect-square rounded-lg bg-canvas p-2">
                        {/* eslint-disable-next-line @next/next/no-img-element -- private, auth-checked API image */}
                        {thumb && <img src={thumb} alt="" className="h-full w-full object-contain mix-blend-multiply" />}
                      </span>
                      <span className="mt-2 block truncate text-[11px] text-ink">{o.name}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_140px]">
              <div>
                <label htmlFor="plan-event" className="mb-2 block text-xs font-semibold text-ink">
                  What’s happening · optional
                </label>
                <input
                  id="plan-event"
                  value={eventName}
                  maxLength={120}
                  onChange={(e) => setEventName(e.target.value)}
                  placeholder="Client presentation"
                  className="w-full rounded-lg border border-line px-3.5 py-2.5 text-sm text-ink outline-none focus:border-rose focus:ring-2 focus:ring-rose/20"
                />
              </div>
              <div>
                <label htmlFor="plan-time" className="mb-2 block text-xs font-semibold text-ink">
                  Time · optional
                </label>
                <input
                  id="plan-time"
                  type="time"
                  value={eventTime}
                  onChange={(e) => setEventTime(e.target.value)}
                  className="w-full rounded-lg border border-line px-3.5 py-2.5 text-sm text-ink outline-none focus:border-rose focus:ring-2 focus:ring-rose/20"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-600">
                {error}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={onClose} className="rounded-lg border border-line px-4 py-2.5 text-sm font-semibold text-ink">
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-rose px-5 py-2.5 text-sm font-semibold text-ink hover:bg-rose-dark hover:text-white disabled:opacity-60"
              >
                {busy ? "Saving…" : editing ? "Change Outfit" : "Add to Calendar"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
