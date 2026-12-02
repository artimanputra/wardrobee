"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeftRight, Bookmark, Plus, RotateCcw, X } from "lucide-react";
import { SelectField } from "@/components/onboarding/Controls";
import OutfitCollage from "@/components/outfits/OutfitCollage";
import { api, itemImageUrl, type Item, type Outfit } from "@/lib/api";
import { BUILDER_SECTIONS, OCCASIONS, ROLE_LIMITS, outfitProblem, roleFor, titleCase, type Role } from "@/lib/outfits";

export default function OutfitBuilderPage() {
  return (
    <Suspense fallback={<p className="py-20 text-center text-sm text-muted">Opening the builder…</p>}>
      <OutfitBuilder />
    </Suspense>
  );
}

interface Draft {
  name: string;
  occasion: string;
  ids: string[];
}

const EMPTY: Draft = { name: "", occasion: "Office", ids: [] };

function OutfitBuilder() {
  const router = useRouter();
  const pathname = usePathname();
  const outfitId = useSearchParams().get("outfit");

  const [items, setItems] = useState<Item[] | null>(null);
  const [outfit, setOutfit] = useState<Outfit | null>(null);
  const [original, setOriginal] = useState<Draft>(EMPTY);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    api
      .listItems()
      .then(setItems)
      .catch((err) => setMessage({ kind: "error", text: err instanceof Error ? err.message : "Couldn’t load your wardrobe." }));
  }, []);

  useEffect(() => {
    if (!outfitId) return;
    api
      .getOutfit(outfitId)
      .then((o) => {
        const d = { name: o.name, occasion: titleCase(o.occasion), ids: o.items.map((i) => i.wardrobe_item_id) };
        setOutfit(o);
        setOriginal(d);
        setDraft(d);
      })
      .catch(() => router.replace(pathname));
  }, [outfitId, pathname, router]);

  const byId = useMemo(() => new Map((items ?? []).map((i) => [i.id, i])), [items]);
  const roleOf = (i: Item) => roleFor(i.category, i.subcategory);
  const selected = draft.ids.map((id) => byId.get(id)).filter((i): i is Item => !!i);

  const toggle = (item: Item) => {
    setMessage(null);
    setDraft((d) => {
      if (d.ids.includes(item.id)) return { ...d, ids: d.ids.filter((id) => id !== item.id) };
      const role = roleOf(item);
      // A dress replaces top + bottom, and vice versa.
      const clash: Role[] = role === "one_piece" ? ["top", "bottom"] : role === "top" || role === "bottom" ? ["one_piece"] : [];
      let ids = d.ids.filter((id) => {
        const r = byId.get(id) && roleOf(byId.get(id)!);
        return !r || !clash.includes(r);
      });
      const sameRole = ids.filter((id) => byId.get(id) && roleOf(byId.get(id)!) === role);
      if (sameRole.length >= ROLE_LIMITS[role]) ids = ids.filter((id) => id !== sameRole[0]); // swap out the oldest
      return { ...d, ids: [...ids, item.id] };
    });
  };

  const save = async () => {
    const problem = outfitProblem(selected.map(roleOf));
    if (!draft.name.trim()) return setMessage({ kind: "error", text: "Give your outfit a name." });
    if (problem) return setMessage({ kind: "error", text: problem });

    setSaving(true);
    setMessage(null);
    try {
      let saved: Outfit;
      if (outfit) {
        await api.replaceOutfitItems(outfit.id, draft.ids);
        saved = await api.updateOutfit(outfit.id, { name: draft.name.trim(), occasion: draft.occasion, is_saved: true });
      } else {
        saved = await api.createOutfit({ name: draft.name.trim(), occasion: draft.occasion, wardrobe_item_ids: draft.ids });
        router.replace(`${pathname}?outfit=${saved.id}`);
      }
      const d = { name: saved.name, occasion: titleCase(saved.occasion), ids: saved.items.map((i) => i.wardrobe_item_id) };
      setOutfit(saved);
      setOriginal(d);
      setDraft(d);
      setMessage({ kind: "ok", text: "Saved to your outfits." });
    } catch (err) {
      setMessage({ kind: "error", text: err instanceof Error ? err.message : "Couldn’t save this outfit." });
    } finally {
      setSaving(false);
    }
  };

  if (!items) {
    return message ? (
      <p className="text-sm text-red-600">{message.text}</p>
    ) : (
      <p className="py-20 text-center text-sm text-muted">Laying out your pieces…</p>
    );
  }

  if (!items.length) {
    return (
      <section className="rounded-2xl bg-white px-6 py-14 text-center">
        <h1 className="font-serif text-3xl text-ink">Your builder needs a few pieces.</h1>
        <p className="mt-3 text-sm text-muted">Add a top, a bottom and some shoes to start putting outfits together.</p>
        <Link href="/add-items" className="mt-6 inline-block rounded-lg bg-rose px-5 py-3 text-sm font-semibold text-ink">
          Add Items
        </Link>
      </section>
    );
  }

  const occasionOptions = Array.from(new Set([...OCCASIONS.map((o) => titleCase(o.label)), draft.occasion]));
  const changed = JSON.stringify(draft) !== JSON.stringify(original);

  return (
    <>
      <h1 className="font-serif text-[2rem] leading-tight text-ink sm:text-[2.6rem]">Your outfit, your finishing touch.</h1>
      <p className="mt-3 text-sm text-muted sm:text-[15px]">
        {outfit ? `Start with ${outfit.name}. Swap any piece to make it feel just right.` : "Pick a piece from each section to build a look from scratch."}
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,520px)_1fr]">
        <div className="lg:sticky lg:top-6 lg:self-start">
          <section className="rounded-2xl border border-line bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="truncate font-serif text-2xl text-ink">{draft.name || "Untitled outfit"}</h2>
              <button
                type="button"
                onClick={() => setDraft(original)}
                disabled={!changed}
                aria-label="Undo changes"
                title="Undo changes"
                className="rounded-md p-1.5 text-ink hover:bg-ivory disabled:opacity-30"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
            <OutfitCollage
              className="mt-4 aspect-square"
              pieces={selected.map((i) => ({ id: i.id, name: i.name, role: roleOf(i), src: itemImageUrl(i.id, i.updated_at) }))}
            />
            <div className="mt-4 flex items-center justify-between text-[11px] text-muted">
              <span className="rounded-full bg-sage px-3 py-1 text-ink/80">
                {selected.length} owned {selected.length === 1 ? "piece" : "pieces"}
              </span>
              <span>{outfitProblem(selected.map(roleOf)) ?? "Ready to wear"}</span>
            </div>
          </section>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="outfit-name" className="mb-2 block text-xs font-semibold text-ink">
                Outfit name
              </label>
              <input
                id="outfit-name"
                value={draft.name}
                maxLength={120}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder="Quiet confidence"
                className="w-full rounded-lg border border-line bg-white px-3.5 py-3 text-sm text-ink outline-none focus:border-rose focus:ring-2 focus:ring-rose/20"
              />
            </div>
            <SelectField
              id="occasion"
              label="Occasion"
              value={draft.occasion}
              options={occasionOptions}
              onChange={(v) => setDraft({ ...draft, occasion: v ?? draft.occasion })}
            />
          </div>

          {message && (
            <p
              role={message.kind === "error" ? "alert" : "status"}
              className={`mt-4 rounded-lg border px-3.5 py-3 text-xs ${
                message.kind === "error" ? "border-red-200 bg-red-50 text-red-600" : "border-sage-dark/20 bg-sage text-ink"
              }`}
            >
              {message.text}
              {message.kind === "ok" && (
                <Link href="/outfits" className="ml-2 font-semibold text-sage-dark hover:underline">
                  View saved outfits
                </Link>
              )}
            </p>
          )}

          <div className="mt-5 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setDraft(original)}
              disabled={!changed}
              className="rounded-lg border border-line bg-white px-5 py-3 text-sm font-semibold text-ink hover:border-rose/50 disabled:opacity-50"
            >
              Reset Changes
            </button>
            <button
              type="button"
              onClick={save}
              disabled={saving}
              aria-busy={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-rose px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-rose-dark hover:text-white active:scale-[0.98] disabled:opacity-60"
            >
              <Bookmark className="h-4 w-4" aria-hidden /> {saving ? "Saving…" : "Save Outfit"}
            </button>
          </div>
        </div>

        <div>
          <div className="flex items-end justify-between">
            <h2 className="font-serif text-2xl text-ink sm:text-[1.75rem]">The pieces that make it</h2>
            <p className="text-[11px] text-muted">{items.length} owned items</p>
          </div>
          <div className="mt-4 space-y-4">
            {BUILDER_SECTIONS.map((section) => {
              const options = items.filter((i) => roleOf(i) === section.role);
              if (!options.length) return null;
              const hasSelection = options.some((i) => draft.ids.includes(i.id));
              return (
                <section key={section.role} className="rounded-2xl border border-line bg-white p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[13px] font-semibold text-ink">{section.title}</h3>
                    <span className="inline-flex items-center gap-1 text-[11px] text-rose">
                      {hasSelection ? (
                        <>
                          Replace <ArrowLeftRight className="h-3 w-3" aria-hidden />
                        </>
                      ) : (
                        <>
                          Add piece <Plus className="h-3 w-3" aria-hidden />
                        </>
                      )}
                    </span>
                  </div>
                  <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                    {options.map((i) => {
                      const on = draft.ids.includes(i.id);
                      return (
                        <li key={i.id}>
                          <button
                            type="button"
                            onClick={() => toggle(i)}
                            aria-pressed={on}
                            className={`flex w-full items-center gap-4 rounded-xl border p-3 text-left transition-colors ${
                              on ? "border-rose/60 bg-blush" : "border-line bg-ivory/60 hover:border-rose/40"
                            }`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element -- private, auth-checked API image */}
                            <img src={itemImageUrl(i.id, i.updated_at)} alt="" className="h-11 w-11 shrink-0 object-contain mix-blend-multiply" />
                            <span className="min-w-0">
                              <span className="block truncate text-xs font-semibold text-ink">{i.name}</span>
                              <span className="mt-1 flex items-center gap-1 text-[10px] text-muted">
                                {on ? (
                                  <>
                                    Selected · Remove <X className="h-2.5 w-2.5" aria-hidden />
                                  </>
                                ) : (
                                  "In your wardrobe"
                                )}
                              </span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  {section.note && <p className="mt-3 text-[11px] text-muted">{section.note}</p>}
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
