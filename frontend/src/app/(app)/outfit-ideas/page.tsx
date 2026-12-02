"use client";

import { Suspense, useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CircleCheck, Leaf, Lock, Pencil, SlidersHorizontal, Sparkles } from "lucide-react";
import { useUser } from "@/components/app/UserContext";
import { SelectField } from "@/components/onboarding/Controls";
import OutfitResultCard from "@/components/outfits/OutfitResultCard";
import { api, type GenerateInput, type Generation, type Outfit } from "@/lib/api";
import { DRESS_CODES, OCCASIONS, STYLES, WEATHER, titleCase } from "@/lib/outfits";

export default function OutfitIdeasPage() {
  return (
    <Suspense fallback={<p className="py-20 text-center text-sm text-muted">Opening your stylist…</p>}>
      <OutfitIdeas />
    </Suspense>
  );
}

function OutfitIdeas() {
  const router = useRouter();
  const pathname = usePathname();
  const generationId = useSearchParams().get("generation");

  const [pieceCount, setPieceCount] = useState<number | null>(null);
  const [form, setForm] = useState<GenerateInput>({ occasion: "Office" });
  const [generation, setGeneration] = useState<Generation | null>(null);
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [busy, setBusy] = useState<string | null>(null); // outfit id being regenerated
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .itemOptions()
      .then((o) => setPieceCount(o.item_count))
      .catch(() => setPieceCount(0));
  }, []);

  // Results live in the URL, so refreshing or sharing the page keeps them.
  useEffect(() => {
    if (!generationId || generation?.id === generationId) return;
    api
      .getGeneration(generationId)
      .then((g) => {
        setGeneration(g);
        setOutfits(g.outfits);
        const { occasion, event_name, event_date, preferred_style, dress_code, weather } = g;
        setForm({ occasion, event_name, event_date, preferred_style, dress_code, weather });
      })
      .catch(() => router.replace(pathname));
  }, [generationId, generation?.id, pathname, router]);

  const onGenerate = async (e: FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setError(null);
    try {
      const g = await api.generateOutfits({
        ...form,
        event_name: form.event_name || null,
        event_date: form.event_date || null,
      });
      setGeneration(g);
      setOutfits(g.outfits);
      router.push(`${pathname}?generation=${g.id}`);
      window.scrollTo({ top: 0 });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setGenerating(false);
    }
  };

  const replaceOutfit = (id: string, next: Outfit) => setOutfits((list) => list.map((o) => (o.id === id ? next : o)));

  const update = useCallback(async (outfit: Outfit, patch: { is_saved?: boolean; is_favourite?: boolean }) => {
    replaceOutfit(outfit.id, { ...outfit, ...patch, ...(patch.is_favourite ? { is_saved: true } : {}) });
    try {
      replaceOutfit(outfit.id, await api.updateOutfit(outfit.id, patch));
    } catch {
      replaceOutfit(outfit.id, outfit);
    }
  }, []);

  const tryAnother = async (outfit: Outfit) => {
    setBusy(outfit.id);
    setError(null);
    try {
      const g = await api.regenerateOutfit(outfit.id);
      if (g.outfits[0]) replaceOutfit(outfit.id, g.outfits[0]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn’t find another combination.");
    } finally {
      setBusy(null);
    }
  };

  if (generating) return <Styling />;
  if (generationId && generation) {
    return (
      <Results
        generation={generation}
        outfits={outfits}
        pieceCount={pieceCount}
        busy={busy}
        error={error}
        onChange={() => router.push(pathname)}
        onSave={(o) => update(o, { is_saved: !o.is_saved })}
        onFavourite={(o) => update(o, { is_favourite: !o.is_favourite })}
        onTryAnother={tryAnother}
      />
    );
  }
  if (generationId) return <p className="py-20 text-center text-sm text-muted">Gathering your looks…</p>;

  return <AgendaForm form={form} setForm={setForm} pieceCount={pieceCount} error={error} onSubmit={onGenerate} />;
}

// ---------------- Agenda form ----------------

const fieldClass =
  "w-full rounded-lg border border-line bg-white px-3.5 py-3 text-sm text-ink placeholder:text-muted/70 outline-none focus:border-rose focus:ring-2 focus:ring-rose/20";

function AgendaForm({
  form,
  setForm,
  pieceCount,
  error,
  onSubmit,
}: {
  form: GenerateInput;
  setForm: (f: GenerateInput) => void;
  pieceCount: number | null;
  error: string | null;
  onSubmit: (e: FormEvent) => void;
}) {
  const set = (patch: Partial<GenerateInput>) => setForm({ ...form, ...patch });
  const empty = pieceCount === 0;

  return (
    <form onSubmit={onSubmit}>
      <h1 className="font-serif text-[2rem] leading-tight text-ink sm:text-[2.6rem]">What’s on your agenda?</h1>
      <p className="mt-3 text-sm text-muted sm:text-[15px]">A little context helps your personal stylist find the right combination.</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_280px] lg:gap-7">
        <div>
          <h2 className="font-serif text-2xl text-ink">Start with the occasion</h2>
          <div role="radiogroup" aria-label="Occasion" className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {OCCASIONS.map(({ label, icon: Icon }) => {
              const active = form.occasion === label;
              return (
                <button
                  key={label}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => set({ occasion: label })}
                  className={`flex aspect-[5/4] flex-col items-center justify-center gap-3 rounded-xl border text-[13px] font-semibold text-ink transition-colors sm:aspect-[8/7] ${
                    active ? "border-rose/60 bg-blush" : "border-line bg-white hover:border-rose/40"
                  }`}
                >
                  <Icon className="h-6 w-6 text-rose" strokeWidth={1.25} aria-hidden />
                  {titleCase(label)}
                  {active && <CircleCheck className="h-4 w-4 text-rose" strokeWidth={1.5} aria-hidden />}
                </button>
              );
            })}
          </div>

          <section className="mt-6 rounded-2xl border border-line bg-white p-5 sm:p-6">
            <h2 className="font-serif text-2xl text-ink">Make it a little more personal</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="event-name" className="mb-2 block text-xs font-semibold text-ink">
                  Event name · optional
                </label>
                <input
                  id="event-name"
                  value={form.event_name ?? ""}
                  maxLength={120}
                  onChange={(e) => set({ event_name: e.target.value })}
                  placeholder="Client presentation"
                  className={fieldClass}
                />
              </div>
              <div>
                <label htmlFor="event-date" className="mb-2 block text-xs font-semibold text-ink">
                  Event date · optional
                </label>
                <input
                  id="event-date"
                  type="date"
                  value={form.event_date ?? ""}
                  onChange={(e) => set({ event_date: e.target.value })}
                  className={fieldClass}
                />
              </div>
              <SelectField
                // Not id="style": a form control with that id shadows form.style, which breaks
                // the display:none Next.js uses to hide this page after navigating away.
                id="preferred-style"
                label="Preferred style"
                placeholder="Any style"
                value={form.preferred_style ?? null}
                options={STYLES}
                onChange={(v) => set({ preferred_style: v })}
              />
              <SelectField
                id="dress-code"
                label="Dress code"
                placeholder="No dress code"
                value={form.dress_code ?? null}
                options={DRESS_CODES}
                onChange={(v) => set({ dress_code: v })}
              />
              <SelectField
                id="weather"
                label="Weather"
                placeholder="Not sure"
                value={form.weather ?? null}
                options={WEATHER}
                onChange={(v) => set({ weather: v })}
              />
              <div>
                <p className="mb-2 block text-xs font-semibold text-ink">Weather source</p>
                <p className={`${fieldClass} flex items-center justify-between text-muted`}>
                  Set by you <Pencil className="h-4 w-4 text-ink" strokeWidth={1.5} aria-hidden />
                </p>
              </div>
            </div>
          </section>
        </div>

        <aside className="self-start rounded-2xl bg-[#323A31] p-6 text-white lg:sticky lg:top-6 lg:mt-14">
          <Sparkles className="h-7 w-7 text-white/80" strokeWidth={1.25} aria-hidden />
          <h2 className="mt-6 font-serif text-3xl leading-snug">Consider it styled.</h2>
          <p className="mt-4 text-sm leading-relaxed text-white/80">
            We’ll bring together your own pieces, with your preferences and the occasion in mind.
          </p>
          <span className="mt-5 inline-block rounded-full bg-sage px-3 py-1.5 text-[11px] text-ink">
            {pieceCount === null ? "Counting your pieces…" : `${pieceCount} ${pieceCount === 1 ? "piece" : "pieces"} to work with`}
          </span>
          <p className="mt-5 text-[11px] leading-relaxed text-white/70">
            No shopping suggestions. Just new possibilities in your private wardrobe.
          </p>
          {error && (
            <p role="alert" className="mt-5 rounded-lg bg-white/10 px-3 py-2.5 text-xs text-white">
              {error}
            </p>
          )}
          {empty ? (
            <Link
              href="/add-items"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-rose px-5 py-3 text-sm font-semibold text-ink"
            >
              Add Your First Pieces
            </Link>
          ) : (
            <button
              type="submit"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-rose px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-rose-dark hover:text-white active:scale-[0.98]"
            >
              <Sparkles className="h-4 w-4" aria-hidden /> Find My Outfits
            </button>
          )}
        </aside>
      </div>
    </form>
  );
}

function Styling() {
  return (
    <div className="grid min-h-[60vh] place-items-center text-center" role="status">
      <div>
        <Sparkles className="mx-auto h-9 w-9 animate-pulse text-rose" strokeWidth={1.25} aria-hidden />
        <p className="mt-5 font-serif text-3xl text-ink">Your stylist is at work.</p>
        <p className="mt-3 text-sm text-muted">Pairing colours, fabrics and the occasion from your own wardrobe…</p>
      </div>
    </div>
  );
}

// ---------------- Results ----------------

function Results({
  generation,
  outfits,
  pieceCount,
  busy,
  error,
  onChange,
  onSave,
  onFavourite,
  onTryAnother,
}: {
  generation: Generation;
  outfits: Outfit[];
  pieceCount: number | null;
  busy: string | null;
  error: string | null;
  onChange: () => void;
  onSave: (o: Outfit) => void;
  onFavourite: (o: Outfit) => void;
  onTryAnother: (o: Outfit) => void;
}) {
  const user = useUser();
  const chips = [
    titleCase(generation.occasion),
    generation.event_name,
    generation.preferred_style,
    generation.dress_code,
  ].filter(Boolean) as string[];

  return (
    <>
      <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-rose">
        <Sparkles className="h-4 w-4" strokeWidth={1.5} aria-hidden /> Your personal AI stylist · {user.full_name.split(" ")[0]}
      </p>
      <h1 className="mt-4 font-serif text-[2rem] leading-tight text-ink sm:text-[2.6rem]">Your clothes. A little new magic.</h1>
      <p className="mt-3 text-sm text-muted sm:text-[15px]">
        {outfits.length === 1 ? "A complete look" : `${outfits.length} complete looks`}, thoughtfully composed from your own wardrobe.
        Nothing to buy. Just more ways to be you.
      </p>

      <section className="mt-6 flex flex-col gap-4 rounded-2xl bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <p className="text-xs font-semibold text-ink">Your edit</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {chips.map((c, i) => (
              <li key={c} className={`rounded-full px-3 py-1.5 text-[11px] text-ink ${i === 0 ? "border border-rose/50 bg-blush" : "bg-ivory"}`}>
                {c}
              </li>
            ))}
            {generation.weather && <li className="rounded-full bg-sage px-3 py-1.5 text-[11px] text-ink">{generation.weather}</li>}
          </ul>
        </div>
        <button
          type="button"
          onClick={onChange}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-line bg-white px-5 py-3 text-sm font-semibold text-ink hover:border-rose/50"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden /> Change Occasion
        </button>
      </section>

      <div className="mt-10 flex flex-col justify-between gap-1 sm:flex-row sm:items-end">
        <h2 className="font-serif text-2xl text-ink sm:text-[1.75rem]">A look for every part of your day.</h2>
        <p className="text-xs text-muted">
          {outfits.length} personal picks{pieceCount !== null && ` · ${pieceCount} owned pieces`}
        </p>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-600">
          {error}
        </p>
      )}

      <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {outfits.map((o) => (
          <OutfitResultCard
            key={o.id}
            outfit={o}
            busy={busy === o.id}
            onToggleSave={() => onSave(o)}
            onToggleFavourite={() => onFavourite(o)}
            onTryAnother={() => onTryAnother(o)}
          />
        ))}
      </div>

      <section className="mt-10 flex flex-col gap-4 rounded-2xl bg-sage p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-4">
          <Leaf className="h-6 w-6 shrink-0 text-sage-dark" strokeWidth={1.5} aria-hidden />
          <div>
            <p className="text-sm font-semibold text-ink">The most personal style starts with what you own.</p>
            <p className="mt-1 text-xs text-muted">Want something different? Swap a single piece in Outfit Builder, or give your stylist a new occasion.</p>
          </div>
        </div>
        <Link
          href="/outfit-builder"
          className="shrink-0 self-start rounded-lg border border-line bg-white px-4 py-2.5 text-xs font-semibold text-ink hover:border-rose/50 sm:self-auto"
        >
          Open Outfit Builder
        </Link>
      </section>
      <p className="mt-6 flex items-center gap-2 text-[11px] text-muted">
        <Lock className="h-3.5 w-3.5" aria-hidden /> Only you can see your wardrobe.
      </p>
    </>
  );
}
