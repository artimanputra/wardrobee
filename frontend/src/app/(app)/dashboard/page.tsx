"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, Heart, Layers, Leaf, Plus, Shirt, Sparkles } from "lucide-react";
import { useUser } from "@/components/app/UserContext";
import OutfitOfTheDay from "@/components/dashboard/OutfitOfTheDay";
import StatCard from "@/components/dashboard/StatCard";
import WardrobeItemCard from "@/components/items/WardrobeItemCard";
import { api, type Item, type Outfit } from "@/lib/api";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

/** Same pick all day, a different one tomorrow. Favourites first. */
function pickOfTheDay(outfits: Outfit[]): Outfit | null {
  const pool = outfits.some((o) => o.is_favourite) ? outfits.filter((o) => o.is_favourite) : outfits;
  if (!pool.length) return null;
  const day = Math.floor(Date.now() / 86_400_000);
  return pool[day % pool.length];
}

/** "Your Ivory silk shirt is in 2 saved outfits…" from real data. */
function wardrobeWisdom(outfits: Outfit[], items: Item[]): string {
  const uses = new Map<string, { name: string; count: number }>();
  for (const o of outfits) {
    for (const p of o.items) {
      const u = uses.get(p.wardrobe_item_id) ?? { name: p.name, count: 0 };
      uses.set(p.wardrobe_item_id, { ...u, count: u.count + 1 });
    }
  }
  const top = [...uses.values()].sort((a, b) => b.count - a.count)[0];
  if (top && top.count > 1) {
    return `A little wardrobe wisdom: your ${top.name} is in ${top.count} saved outfits. One favourite piece, more than one possibility.`;
  }
  const unused = items.filter((i) => !uses.has(i.id)).length;
  if (items.length && unused) {
    return `A little wardrobe wisdom: ${unused} of your ${items.length} pieces haven’t been styled yet. Ask your stylist for something new.`;
  }
  return "A little wardrobe wisdom: the most personal style starts with what you already own.";
}

export default function DashboardPage() {
  const user = useUser();
  const firstName = user.full_name.split(" ")[0];

  const [items, setItems] = useState<Item[] | null>(null);
  const [outfits, setOutfits] = useState<Outfit[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.listItems(), api.listOutfits({ saved: true })])
      .then(([i, o]) => {
        setItems(i);
        setOutfits(o);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Couldn’t load your dashboard."));
  }, []);

  const pick = useMemo(() => (outfits ? pickOfTheDay(outfits) : null), [outfits]);
  const newest = (items ?? []).slice(0, 4); // API returns newest first
  const loading = !items || !outfits;

  return (
    <>
      <h1 className="font-serif text-[2rem] leading-tight text-ink sm:text-[2.6rem]">A good day to feel like you.</h1>
      <p className="mt-3 text-sm text-muted sm:text-[15px]" suppressHydrationWarning>
        {greeting()}, {firstName}. Let’s make getting dressed the easiest part of your day.
      </p>

      {error && <p className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}

      <div className="mt-6 grid grid-cols-3 gap-2 sm:mt-8 sm:gap-5">
        <StatCard icon={Shirt} value={items?.length ?? 0} label="Wardrobe pieces" />
        <StatCard icon={Layers} value={outfits?.length ?? 0} label="Outfits saved" />
        <StatCard icon={Heart} value={outfits?.filter((o) => o.is_favourite).length ?? 0} label="Favourite outfits" />
      </div>

      <div className="mt-6 grid gap-6 lg:mt-7 lg:grid-cols-[1fr_300px]">
        {loading ? (
          <div className="min-h-64 animate-pulse rounded-2xl border border-line bg-white" aria-label="Loading" />
        ) : (
          <OutfitOfTheDay outfit={pick} />
        )}

        <div className="flex flex-col gap-5">
          <section className="rounded-2xl bg-[#323A31] p-6 text-white">
            <Sparkles className="h-6 w-6 text-white/80" strokeWidth={1.25} aria-hidden />
            <h2 className="mt-5 font-serif text-[1.75rem] leading-snug">A fresh take on your favourites.</h2>
            <p className="mt-4 text-xs leading-relaxed text-white/80">Tell your personal stylist what’s on your agenda.</p>
            <Link
              href="/outfit-ideas"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-rose px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-rose-dark hover:text-white active:scale-[0.98]"
            >
              <Sparkles className="h-4 w-4" aria-hidden /> Generate Outfit
            </Link>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5">
            <div className="flex gap-3">
              <Plus className="h-6 w-6 shrink-0 rounded-full border border-rose p-1 text-rose" aria-hidden />
              <div>
                <h2 className="text-sm font-semibold text-ink">Quick Add Item</h2>
                <p className="mt-1.5 text-[11px] text-muted">Give a favourite piece a home.</p>
              </div>
            </div>
            <Link
              href="/add-items"
              className="mt-5 inline-block rounded-lg border border-line px-3.5 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-rose/50"
            >
              Upload a Piece
            </Link>
          </section>
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_300px] lg:gap-6">
        <section aria-labelledby="new-items">
          <div className="flex items-end justify-between">
            <h2 id="new-items" className="font-serif text-2xl text-ink">
              New to your wardrobe
            </h2>
            {!!items?.length && (
              <Link href="/wardrobe" className="inline-flex items-center gap-1 text-xs text-rose hover:text-rose-dark">
                View all {items.length} <ArrowRight className="h-3 w-3" aria-hidden />
              </Link>
            )}
          </div>
          {newest.length ? (
            <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {newest.map((item) => (
                <WardrobeItemCard key={item.id} item={item} onToggleFavourite={toggleItemFavourite(item, setItems)} />
              ))}
            </div>
          ) : (
            !loading && (
              <div className="mt-5 rounded-2xl border border-line bg-white px-6 py-10 text-center">
                <p className="text-sm text-muted">Your wardrobe is empty for now.</p>
                <Link href="/add-items" className="mt-4 inline-block rounded-lg bg-rose px-4 py-2.5 text-xs font-semibold text-ink">
                  Upload My First Piece
                </Link>
              </div>
            )
          )}
        </section>

        <section aria-labelledby="calendar">
          <h2 id="calendar" className="font-serif text-2xl text-ink">
            On your calendar
          </h2>
          <div className="mt-5 rounded-2xl border border-line bg-white p-5 text-center">
            <CalendarDays className="mx-auto h-7 w-7 text-rose" strokeWidth={1.25} aria-hidden />
            <p className="mt-3 text-sm text-ink">Planning your week is coming soon.</p>
            <p className="mt-1.5 text-[11px] text-muted">Got an event already? Tell your stylist about it.</p>
            <Link href="/outfit-ideas" className="mt-4 inline-block rounded-lg border border-line px-3.5 py-2 text-xs font-semibold text-ink hover:border-rose/50">
              Plan an Outfit
            </Link>
          </div>
        </section>
      </div>

      {!loading && (
        <p className="mt-10 flex items-start gap-3 rounded-xl bg-sage px-5 py-4 text-xs leading-relaxed text-ink/85">
          <Leaf className="h-5 w-5 shrink-0 text-sage-dark" strokeWidth={1.5} aria-hidden /> {wardrobeWisdom(outfits ?? [], items ?? [])}
        </p>
      )}
    </>
  );
}

function toggleItemFavourite(item: Item, setItems: (fn: (list: Item[] | null) => Item[] | null) => void) {
  return async () => {
    const flip = (is_favourite: boolean) => setItems((list) => list?.map((i) => (i.id === item.id ? { ...i, is_favourite } : i)) ?? null);
    flip(!item.is_favourite);
    try {
      await api.updateItem(item.id, { is_favourite: !item.is_favourite });
    } catch {
      flip(item.is_favourite);
    }
  };
}
