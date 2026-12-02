"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Camera, LayoutGrid, Lock, Plus, Search, Shirt, Sparkles, Tag } from "lucide-react";
import { useUser } from "@/components/app/UserContext";
import FilterMenu from "@/components/items/FilterMenu";
import WardrobeItemCard from "@/components/items/WardrobeItemCard";
import { api, type Item, type ItemOptions } from "@/lib/api";

const SORTS = {
  recent: { label: "Recently added", fn: (a: Item, b: Item) => b.created_at.localeCompare(a.created_at) },
  oldest: { label: "Oldest first", fn: (a: Item, b: Item) => a.created_at.localeCompare(b.created_at) },
  name: { label: "Name A–Z", fn: (a: Item, b: Item) => a.name.localeCompare(b.name) },
  favourites: {
    label: "Favourites first",
    fn: (a: Item, b: Item) => Number(b.is_favourite) - Number(a.is_favourite) || b.created_at.localeCompare(a.created_at),
  },
};
type SortKey = keyof typeof SORTS;

const chip = (active: boolean) =>
  `shrink-0 rounded-full border px-3 py-1.5 text-[11px] text-ink transition-colors ${
    active ? "border-rose/60 bg-blush" : "border-transparent bg-ivory hover:border-line"
  }`;

export default function WardrobePage() {
  const user = useUser();
  const firstName = user.full_name.split(" ")[0];

  const [items, setItems] = useState<Item[] | null>(null);
  const [options, setOptions] = useState<ItemOptions | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("recent");
  const [category, setCategory] = useState<string | null>(null);
  const [colour, setColour] = useState<string | null>(null);
  const [season, setSeason] = useState<string | null>(null);
  const [occasion, setOccasion] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.listItems(), api.itemOptions()])
      .then(([list, opts]) => {
        setItems(list);
        setOptions(opts);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Couldn't load your wardrobe."));
  }, []);

  const toggleFavourite = async (item: Item) => {
    const flip = (is_favourite: boolean) =>
      setItems((list) => list?.map((i) => (i.id === item.id ? { ...i, is_favourite } : i)) ?? null);
    flip(!item.is_favourite); // feels instant; rolled back if the save fails
    try {
      await api.updateItem(item.id, { is_favourite: !item.is_favourite });
    } catch {
      flip(item.is_favourite);
    }
  };

  const all = useMemo(() => items ?? [], [items]);

  // Filter choices come from what's actually in the wardrobe, so nothing leads to an empty list.
  const filterChoices = useMemo(() => {
    const colours = new Map<string, string>();
    const seasons = new Set<string>();
    const occasions = new Set<string>();
    for (const i of all) {
      i.colours.forEach((c) => colours.set(c.name, c.hex));
      seasons.add(i.season);
      i.occasions.forEach((o) => occasions.add(o));
    }
    return {
      colours: [...colours].map(([name, hex]) => ({ value: name, label: name, swatch: hex })),
      seasons: [...seasons].map((s) => ({ value: s, label: s })),
      occasions: [...occasions].map((o) => ({ value: o, label: o })),
    };
  }, [all]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all
      .filter((i) => !category || i.category === category)
      .filter((i) => !colour || i.colours.some((c) => c.name === colour))
      .filter((i) => !season || i.season === season || i.season === "All seasons")
      .filter((i) => !occasion || i.occasions.includes(occasion))
      .filter(
        (i) =>
          !q ||
          [i.name, i.brand, i.category, i.subcategory, ...i.occasions, ...i.colours.map((c) => c.name)]
            .filter(Boolean)
            .some((v) => v!.toLowerCase().includes(q)),
      )
      .sort(SORTS[sort].fn);
  }, [all, query, category, colour, season, occasion, sort]);

  const countFor = (cat: string) => all.filter((i) => i.category === cat).length;
  const clearFilters = () => {
    setQuery("");
    setCategory(null);
    setColour(null);
    setSeason(null);
    setOccasion(null);
  };

  if (error) {
    return <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>;
  }
  if (!items) return <p className="py-20 text-center text-sm text-muted">Opening your wardrobe…</p>;
  if (items.length === 0) return <EmptyWardrobe firstName={firstName} />;

  const piecesLabel = `${items.length} ${items.length === 1 ? "piece" : "pieces"}`;

  return (
    <>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-serif text-[2rem] leading-tight text-ink sm:text-[2.6rem]">Your wardrobe, beautifully in view.</h1>
          <p className="mt-3 text-sm text-muted sm:text-[15px]">{piecesLabel}. Endless ways to make them yours.</p>
        </div>
        <Link
          href="/add-items"
          className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-lg bg-rose px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-rose-dark hover:text-white active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" aria-hidden /> Add New Item
        </Link>
      </div>
      <div className="mt-6 flex items-center justify-between gap-4 text-[11px] text-muted">
        <p className="flex items-center gap-2">
          <Lock className="h-3.5 w-3.5" aria-hidden /> Only you can see your wardrobe.
        </p>
        <p className="hidden sm:block">{user.full_name}’s personal wardrobe</p>
      </div>

      <section aria-label="Find a favourite" className="mt-5 rounded-2xl bg-white p-4 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-[1fr_230px]">
          <div>
            <label htmlFor="search" className="mb-2 block text-xs font-semibold text-ink">
              Find a favourite
            </label>
            <div className="relative">
              <input
                id="search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, brand or tag…"
                className="w-full rounded-lg border border-line bg-white py-3 pl-3.5 pr-10 text-sm text-ink placeholder:text-muted/70 outline-none focus:border-rose focus:ring-2 focus:ring-rose/20"
              />
              <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink" aria-hidden />
            </div>
          </div>
          <div className="hidden sm:block">
            <label htmlFor="sort" className="mb-2 block text-xs font-semibold text-ink">
              Sort by
            </label>
            <select
              id="sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="w-full rounded-lg border border-line bg-white px-3.5 py-3 text-sm text-ink outline-none focus:border-rose"
            >
              {Object.entries(SORTS).map(([key, s]) => (
                <option key={key} value={key}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Category">
          <button type="button" aria-pressed={!category} onClick={() => setCategory(null)} className={chip(!category)}>
            All Items · {items.length}
          </button>
          {options?.categories.map(({ name }) => {
            const n = countFor(name);
            return (
              <button
                key={name}
                type="button"
                aria-pressed={category === name}
                onClick={() => setCategory(category === name ? null : name)}
                className={`${chip(category === name)} ${n ? "" : "opacity-50"}`}
              >
                {name}
                {n > 0 && ` · ${n}`}
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-5">
          <FilterMenu label="Colour" options={filterChoices.colours} value={colour} onChange={setColour} />
          <FilterMenu label="Season" options={filterChoices.seasons} value={season} onChange={setSeason} />
          <FilterMenu label="Occasion" options={filterChoices.occasions} value={occasion} onChange={setOccasion} />
          {/* Sort moves into the filter row on phones. */}
          <div className="sm:hidden">
            <FilterMenu
              label="Sort"
              options={Object.entries(SORTS).map(([value, s]) => ({ value, label: s.label }))}
              value={sort === "recent" ? null : sort}
              onChange={(v) => setSort((v as SortKey) ?? "recent")}
            />
          </div>
          <p className="ml-2 hidden text-[11px] text-muted md:block">Find the pieces that fit your moment.</p>
        </div>
      </section>

      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink">{category ?? "All pieces"}</h2>
        <p className="flex items-center gap-2 text-[11px] text-muted">
          Showing {visible.length} of {items.length}
          <LayoutGrid className="h-4 w-4 text-rose" strokeWidth={1.5} aria-hidden />
        </p>
      </div>

      {visible.length ? (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
          {visible.map((item) => (
            <WardrobeItemCard key={item.id} item={item} onToggleFavourite={toggleFavourite} />
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-2xl border border-line bg-white px-6 py-12 text-center">
          <p className="font-serif text-xl text-ink">Nothing matches just yet.</p>
          <p className="mt-2 text-xs text-muted">Try a different search or filter.</p>
          <button type="button" onClick={clearFilters} className="mt-5 rounded-lg border border-line px-4 py-2 text-xs font-semibold text-ink hover:border-rose/50">
            Clear filters
          </button>
        </div>
      )}

      <div className="mt-12 text-center">
        <p className="text-xs text-muted">A little wardrobe. A world of possibilities.</p>
        <Link
          href="/outfit-ideas"
          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-line bg-white px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-rose/50"
        >
          <Sparkles className="h-4 w-4" aria-hidden /> Style My Pieces
        </Link>
      </div>
    </>
  );
}

function EmptyWardrobe({ firstName }: { firstName: string }) {
  return (
    <>
      <p className="inline-block rounded-full bg-sage px-3 py-1.5 text-[11px] uppercase tracking-wide text-sage-dark">
        New account · before your first upload
      </p>
      <h1 className="mt-6 font-serif text-[2rem] leading-tight text-ink sm:text-[2.6rem]">Your story starts with a piece.</h1>
      <p className="mt-3 text-sm text-muted sm:text-[15px]">0 pieces · {firstName}’s private wardrobe</p>

      <section className="mt-8 rounded-2xl bg-white px-5 py-12 text-center sm:px-10 sm:py-16">
        <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-sage sm:h-24 sm:w-24">
          <Shirt className="h-9 w-9 text-sage-dark" strokeWidth={1.25} aria-hidden />
        </span>
        <h2 className="mt-7 font-serif text-2xl text-ink sm:text-[2.2rem]">Make a little space for your favourites.</h2>
        <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-muted">
          Start with a top, a bottom or dress, and a pair of shoes. Add a bag and an accessory to bring a complete look together.
        </p>
        <Link
          href="/add-items"
          className="mt-7 inline-flex items-center gap-2 rounded-lg bg-rose px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-rose-dark hover:text-white active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" aria-hidden /> Upload My First Piece
        </Link>
        <ol className="mx-auto mt-10 grid max-w-md grid-cols-3 gap-4 text-[11px] text-muted sm:text-xs">
          {[
            { icon: Camera, label: "Take a clear photo" },
            { icon: Tag, label: "Add a few details" },
            { icon: Sparkles, label: "Discover your outfits" },
          ].map(({ icon: Icon, label }, i) => (
            <li key={label} className="flex flex-col items-center gap-2">
              <Icon className="h-5 w-5 text-rose" strokeWidth={1.5} aria-hidden />
              {i + 1}. {label}
            </li>
          ))}
        </ol>
        <p className="mt-10 flex items-center justify-center gap-2 text-[11px] text-muted">
          <Lock className="h-3.5 w-3.5" aria-hidden /> Only you can see your wardrobe.
        </p>
      </section>
    </>
  );
}
