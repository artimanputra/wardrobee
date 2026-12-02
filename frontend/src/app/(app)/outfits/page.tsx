"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, PanelsTopLeft, Sparkles } from "lucide-react";
import SavedOutfitCard from "@/components/outfits/SavedOutfitCard";
import { api, type Outfit } from "@/lib/api";
import { titleCase } from "@/lib/outfits";

type Source = "all" | "favourites" | "stylist" | "builder";
const SOURCES: { key: Source; label: string }[] = [
  { key: "all", label: "All" },
  { key: "favourites", label: "Favourites" },
  { key: "stylist", label: "From your stylist" },
  { key: "builder", label: "Built by you" },
];

const chip = (active: boolean) =>
  `rounded-full border px-3 py-1.5 text-[11px] text-ink transition-colors ${
    active ? "border-rose/60 bg-blush" : "border-transparent bg-ivory hover:border-line"
  }`;

export default function SavedOutfitsPage() {
  const [outfits, setOutfits] = useState<Outfit[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<Source>("all");
  const [occasion, setOccasion] = useState<string | null>(null);

  useEffect(() => {
    api
      .listOutfits({ saved: true })
      .then(setOutfits)
      .catch((err) => setError(err instanceof Error ? err.message : "Couldn’t load your outfits."));
  }, []);

  const all = useMemo(() => outfits ?? [], [outfits]);
  const occasions = useMemo(() => [...new Set(all.map((o) => titleCase(o.occasion)))], [all]);
  const visible = all.filter(
    (o) =>
      (source === "all" ||
        (source === "favourites" && o.is_favourite) ||
        (source === "stylist" && o.generation_id) ||
        (source === "builder" && !o.generation_id)) &&
      (!occasion || titleCase(o.occasion) === occasion),
  );

  const replace = (o: Outfit) => setOutfits((list) => list?.map((x) => (x.id === o.id ? o : x)) ?? null);
  const remove = (id: string) => setOutfits((list) => list?.filter((x) => x.id !== id) ?? null);

  const toggleFavourite = async (o: Outfit) => {
    replace({ ...o, is_favourite: !o.is_favourite });
    try {
      replace(await api.updateOutfit(o.id, { is_favourite: !o.is_favourite }));
    } catch {
      replace(o);
    }
  };

  const unsave = async (o: Outfit) => {
    remove(o.id);
    try {
      await api.updateOutfit(o.id, { is_saved: false, is_favourite: false });
    } catch {
      setOutfits((list) => (list ? [o, ...list] : list));
    }
  };

  const del = async (o: Outfit) => {
    remove(o.id);
    try {
      await api.deleteOutfit(o.id);
    } catch {
      setOutfits((list) => (list ? [o, ...list] : list));
      setError("Couldn’t delete that outfit. Please try again.");
    }
  };

  if (error && !outfits) return <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>;
  if (!outfits) return <p className="py-20 text-center text-sm text-muted">Gathering your looks…</p>;

  return (
    <>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-serif text-[2rem] leading-tight text-ink sm:text-[2.6rem]">Looks you love, kept close.</h1>
          <p className="mt-3 text-sm text-muted sm:text-[15px]">
            {all.length ? `${all.length} saved ${all.length === 1 ? "outfit" : "outfits"}, all from your own wardrobe.` : "Your saved outfits will live here."}
          </p>
        </div>
        <div className="flex gap-2 self-start">
          <Link
            href="/outfit-ideas"
            className="inline-flex items-center gap-2 rounded-lg bg-rose px-4 py-3 text-sm font-semibold text-ink hover:bg-rose-dark hover:text-white"
          >
            <Sparkles className="h-4 w-4" aria-hidden /> Get Ideas
          </Link>
          <Link
            href="/outfit-builder"
            className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-4 py-3 text-sm font-semibold text-ink hover:border-rose/50"
          >
            <PanelsTopLeft className="h-4 w-4" aria-hidden /> Build One
          </Link>
        </div>
      </div>

      {all.length === 0 ? (
        <section className="mt-8 rounded-2xl bg-white px-6 py-14 text-center">
          <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-sage">
            <Bookmark className="h-8 w-8 text-sage-dark" strokeWidth={1.25} aria-hidden />
          </span>
          <h2 className="mt-6 font-serif text-2xl text-ink sm:text-3xl">No saved outfits yet.</h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted">
            Ask your stylist for ideas and press Save Outfit, or put a look together yourself in Outfit Builder.
          </p>
        </section>
      ) : (
        <>
          <section aria-label="Filter outfits" className="mt-6 space-y-3 rounded-2xl bg-white p-4 sm:p-5">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Source">
              {SOURCES.map((s) => (
                <button key={s.key} type="button" aria-pressed={source === s.key} onClick={() => setSource(s.key)} className={chip(source === s.key)}>
                  {s.label}
                </button>
              ))}
            </div>
            {occasions.length > 1 && (
              <div className="flex flex-wrap gap-2 border-t border-line pt-3" role="group" aria-label="Occasion">
                <button type="button" aria-pressed={!occasion} onClick={() => setOccasion(null)} className={chip(!occasion)}>
                  Any occasion
                </button>
                {occasions.map((o) => (
                  <button key={o} type="button" aria-pressed={occasion === o} onClick={() => setOccasion(occasion === o ? null : o)} className={chip(occasion === o)}>
                    {o}
                  </button>
                ))}
              </div>
            )}
          </section>

          {error && <p className="mt-4 text-xs text-red-600">{error}</p>}

          {visible.length ? (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((o) => (
                <SavedOutfitCard
                  key={o.id}
                  outfit={o}
                  onFavourite={() => toggleFavourite(o)}
                  onUnsave={() => unsave(o)}
                  onDelete={() => del(o)}
                />
              ))}
            </div>
          ) : (
            <p className="mt-10 text-center text-sm text-muted">No outfits match this filter.</p>
          )}
        </>
      )}
    </>
  );
}
