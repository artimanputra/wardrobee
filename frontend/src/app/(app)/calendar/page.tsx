"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check, ChevronLeft, ChevronRight, Heart, Plus, X } from "lucide-react";
import PlanDialog, { outfitThumb } from "@/components/calendar/PlanDialog";
import { api, type Outfit, type Plan } from "@/lib/api";
import { formatShort, formatTime, monthGrid, toISODate, todayISO } from "@/lib/dates";
import { titleCase } from "@/lib/outfits";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

interface DialogState {
  date: string;
  outfitId?: string | null;
  editing?: Plan | null;
}

export default function CalendarPage() {
  const today = todayISO();
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const [plans, setPlans] = useState<Plan[]>([]);
  const [next, setNext] = useState<Plan | null>(null);
  const [outfits, setOutfits] = useState<Outfit[] | null>(null);
  const [picked, setPicked] = useState<Outfit | null>(null); // chosen from the collection, waiting for a date
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [error, setError] = useState<string | null>(null);

  const days = useMemo(() => monthGrid(month.year, month.month), [month]);
  const start = toISODate(new Date(month.year, month.month, 1));
  const end = toISODate(new Date(month.year, month.month + 1, 0));

  const load = useCallback(() => {
    Promise.all([api.listPlans(start, end), api.nextPlan(today)])
      .then(([p, n]) => {
        setPlans(p);
        setNext(n);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Couldn’t load your calendar."));
  }, [start, end, today]);

  useEffect(load, [load]);
  useEffect(() => {
    api
      .listOutfits({ saved: true })
      .then(setOutfits)
      .catch(() => setOutfits([]));
  }, []);

  const byDate = useMemo(() => {
    const map = new Map<string, Plan[]>();
    plans.forEach((p) => map.set(p.plan_date, [...(map.get(p.plan_date) ?? []), p]));
    return map;
  }, [plans]);

  const worn = plans.filter((p) => p.is_worn).length;
  const shift = (delta: number) =>
    setMonth(({ year, month: m }) => {
      const d = new Date(year, m + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  const goToday = () => {
    const d = new Date();
    setMonth({ year: d.getFullYear(), month: d.getMonth() });
  };

  const openDay = (date: string) => {
    setDialog({ date, outfitId: picked?.id });
    setPicked(null);
  };

  const favourites = outfits?.filter((o) => o.is_favourite).length ?? 0;
  const title = new Date(month.year, month.month, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" });

  return (
    <>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-serif text-[2rem] leading-tight text-ink sm:text-[2.6rem]">A little planning. A lighter morning.</h1>
          <p className="mt-3 text-sm text-muted sm:text-[15px]">Your saved outfits, ready for the moments that matter.</p>
        </div>
        <button
          type="button"
          onClick={() => setDialog({ date: today })}
          className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg bg-rose px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-rose-dark hover:text-white active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" aria-hidden /> Plan an Outfit
        </button>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 sm:gap-4">
          <button type="button" onClick={() => shift(-1)} aria-label="Previous month" className="rounded-md p-2 text-ink hover:bg-white">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <h2 className="min-w-44 text-center font-serif text-2xl text-ink sm:min-w-56 sm:text-[2rem]" aria-live="polite">
            {title}
          </h2>
          <button type="button" onClick={() => shift(1)} aria-label="Next month" className="rounded-md p-2 text-ink hover:bg-white">
            <ChevronRight className="h-5 w-5" />
          </button>
          <button type="button" onClick={goToday} className="ml-1 rounded-lg border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink hover:border-rose/50">
            Today
          </button>
        </div>
        <div className="flex items-center gap-2 text-[11px]">
          <span className="rounded-full border border-rose/50 bg-blush px-3 py-1.5 text-ink">{plans.length - worn} planned</span>
          <span className="rounded-full bg-sage px-3 py-1.5 text-sage-dark">{worn} worn</span>
          <span className="px-2 text-ink">Month</span>
        </div>
      </div>

      {picked && (
        <div role="status" className="mt-5 flex items-center gap-3 rounded-xl border border-rose/40 bg-blush px-4 py-3 text-sm text-ink">
          <span className="flex-1">
            Now choose a day for <strong>{picked.name}</strong>.
          </span>
          <button type="button" onClick={() => setPicked(null)} aria-label="Cancel" className="text-muted hover:text-ink">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      <section aria-label={title} className="mt-6 rounded-2xl border border-line bg-white p-2 sm:p-3">
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {WEEKDAYS.map((d) => (
            <div key={d} className="px-1 pb-2 pt-1 text-[10px] uppercase text-muted sm:px-2">
              {d}
            </div>
          ))}
          {days.map((d, i) => {
            if (!d) return <div key={`pad-${i}`} aria-hidden />;
            const iso = toISODate(d);
            const dayPlans = byDate.get(iso) ?? [];
            const first = dayPlans[0];
            const isToday = iso === today;
            const thumb = first && outfitThumb(first.outfit);
            return (
              <button
                key={iso}
                type="button"
                onClick={() => openDay(iso)}
                aria-label={`${d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}${
                  dayPlans.length ? `, ${dayPlans.map((p) => p.outfit.name).join(", ")}` : ""
                }`}
                className={`group flex min-h-16 flex-col rounded-lg border p-1.5 text-left transition-colors sm:min-h-28 sm:rounded-xl sm:p-2.5 ${
                  isToday ? "border-rose/60 bg-blush" : picked ? "border-rose/30 bg-ivory hover:bg-blush/60" : "border-transparent bg-ivory hover:border-line"
                }`}
              >
                <span className="flex items-start justify-between gap-1">
                  <span className={`text-xs sm:text-[13px] ${isToday ? "font-semibold text-ink" : "text-ink"}`}>{d.getDate()}</span>
                  {first && (
                    <span className={`hidden text-[9px] sm:inline ${first.is_worn ? "text-sage-dark" : "text-rose"}`}>
                      {first.is_worn ? "✓ Worn" : "Planned"}
                    </span>
                  )}
                </span>
                {isToday && !first && <span className="mt-1 hidden text-[10px] text-rose sm:block">Today · Add outfit +</span>}
                {first && (
                  <span className="mt-1.5 flex min-w-0 flex-col sm:mt-2">
                    <span className="flex items-center gap-1.5">
                      {/* eslint-disable-next-line @next/next/no-img-element -- private, auth-checked API image */}
                      {thumb && <img src={thumb} alt="" className="h-6 w-6 shrink-0 object-contain mix-blend-multiply sm:h-8 sm:w-8" />}
                      <span className="hidden truncate text-[10px] font-semibold text-ink sm:block">{first.outfit.name}</span>
                    </span>
                    <span className="mt-1.5 hidden truncate text-[9px] text-muted sm:block">
                      {first.event_name ?? titleCase(first.outfit.occasion)}
                      {dayPlans.length > 1 && ` · +${dayPlans.length - 1} more`}
                    </span>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_300px]">
        <section aria-labelledby="collection" className="rounded-2xl border border-line bg-white p-5 sm:p-6">
          <div className="flex items-end justify-between gap-3">
            <h2 id="collection" className="font-serif text-2xl text-ink sm:text-[1.75rem]">
              Your saved outfit collection
            </h2>
            {outfits && (
              <p className="shrink-0 text-[11px] text-muted">
                {outfits.length} saved · {favourites} favourites
              </p>
            )}
          </div>
          {outfits && outfits.length === 0 ? (
            <p className="mt-6 text-sm text-muted">
              Nothing saved yet.{" "}
              <Link href="/outfit-ideas" className="font-semibold text-rose hover:underline">
                Find some outfits
              </Link>{" "}
              to start planning.
            </p>
          ) : (
            <ul className="-mx-1 mt-5 flex gap-4 overflow-x-auto px-1 pb-2">
              {(outfits ?? []).map((o) => {
                const thumb = outfitThumb(o);
                const on = picked?.id === o.id;
                return (
                  <li key={o.id} className="w-24 shrink-0 sm:w-28">
                    <button
                      type="button"
                      onClick={() => setPicked(on ? null : o)}
                      aria-pressed={on}
                      className={`w-full rounded-xl p-1.5 text-left transition-colors ${on ? "bg-blush ring-1 ring-rose/60" : "hover:bg-ivory"}`}
                    >
                      <span className="block aspect-square">
                        {/* eslint-disable-next-line @next/next/no-img-element -- private, auth-checked API image */}
                        {thumb && <img src={thumb} alt="" className="h-full w-full object-contain mix-blend-multiply" />}
                      </span>
                      <span className="mt-2 flex items-center gap-1 text-[11px] text-ink">
                        <span className="truncate">{o.name}</span>
                        {o.is_favourite && <Heart className="h-3 w-3 shrink-0 text-rose" aria-label="Favourite" />}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="mt-4 text-[11px] text-muted">Choose a saved look, then select a date. Past outfits stay in your worn history.</p>
        </section>

        <section aria-labelledby="up-next" className="self-start rounded-2xl border border-line bg-white p-5 sm:p-6">
          {next ? (
            <>
              <span className="inline-block rounded-full border border-rose/50 bg-blush px-3 py-1 text-[11px] uppercase text-ink">
                Up next · {formatShort(next.plan_date)}
              </span>
              <h2 id="up-next" className="mt-5 font-serif text-2xl text-ink sm:text-[1.9rem]">
                {next.event_name ?? next.outfit.name}
              </h2>
              <p className="mt-3 text-xs text-muted">
                {[next.outfit.name, titleCase(next.outfit.occasion), formatTime(next.event_time)].filter(Boolean).join(" · ")}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setDialog({ date: next.plan_date, editing: next })}
                  className="rounded-lg border border-line px-4 py-2.5 text-sm font-semibold text-ink hover:border-rose/50"
                >
                  Change Outfit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await api.updatePlan(next.id, { is_worn: true }).catch(() => undefined);
                    load();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2.5 text-xs text-sage-dark hover:bg-sage"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden /> Mark worn
                </button>
              </div>
            </>
          ) : (
            <>
              <h2 id="up-next" className="font-serif text-2xl text-ink">Nothing planned yet.</h2>
              <p className="mt-3 text-xs text-muted">Pick a day on the calendar and give it an outfit.</p>
            </>
          )}
        </section>
      </div>

      {dialog && (
        <PlanDialog
          key={`${dialog.date}-${dialog.editing?.id ?? "new"}`}
          date={dialog.date}
          plans={byDate.get(dialog.date) ?? []}
          outfits={outfits ?? []}
          initialOutfitId={dialog.outfitId}
          editing={dialog.editing}
          onClose={() => setDialog(null)}
          onChanged={load}
        />
      )}
    </>
  );
}
