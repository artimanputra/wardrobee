"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Check, Heart, ImageUp, Lock, Trash2 } from "lucide-react";
import { useUser } from "@/components/app/UserContext";
import ColourPicker from "@/components/items/ColourPicker";
import TagPicker from "@/components/items/TagPicker";
import { ACCEPTED, MAX_MB } from "@/components/items/UploadDropzone";
import { SelectField } from "@/components/onboarding/Controls";
import {
  api,
  ApiError,
  itemImageUrl,
  uploadPreviewUrl,
  type Colour,
  type Item,
  type ItemOptions,
} from "@/lib/api";

const inputClass =
  "w-full rounded-lg border border-line bg-white px-3.5 py-3 text-sm text-ink placeholder:text-muted/70 outline-none focus:border-rose focus:ring-2 focus:ring-rose/20";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export default function ItemPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const user = useUser();
  const fileInput = useRef<HTMLInputElement>(null);

  const [item, setItem] = useState<Item | null>(null);
  const [options, setOptions] = useState<ItemOptions | null>(null);
  const [notFound, setNotFound] = useState(false);

  const [name, setName] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [subcategory, setSubcategory] = useState<string | null>(null);
  const [colours, setColours] = useState<Colour[]>([]);
  const [season, setSeason] = useState("All seasons");
  const [occasions, setOccasions] = useState<string[]>([]);
  const [brand, setBrand] = useState("");
  const [newPhoto, setNewPhoto] = useState<string | null>(null);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const fill = (i: Item) => {
    setItem(i);
    setName(i.name);
    setCategory(i.category);
    setSubcategory(i.subcategory);
    setColours(i.colours);
    setSeason(i.season);
    setOccasions(i.occasions);
    setBrand(i.brand ?? "");
    setNewPhoto(null);
  };

  useEffect(() => {
    Promise.all([api.getItem(id), api.itemOptions()])
      .then(([i, opts]) => {
        fill(i);
        setOptions(opts);
      })
      .catch((err) => {
        if (err instanceof ApiError && (err.status === 404 || err.status === 422)) setNotFound(true);
        else setMessage({ kind: "error", text: err instanceof Error ? err.message : "Couldn't load this piece." });
      });
  }, [id]);

  const replacePhoto = async (file: File) => {
    if (file.size > MAX_MB * 1024 * 1024) {
      setMessage({ kind: "error", text: `That photo is over ${MAX_MB} MB.` });
      return;
    }
    setUploading(true);
    setMessage(null);
    try {
      const res = await api.uploadItemPhoto(file);
      setNewPhoto(res.upload_id);
    } catch (err) {
      setMessage({ kind: "error", text: err instanceof Error ? err.message : "Upload failed." });
    } finally {
      setUploading(false);
    }
  };

  const toggleFavourite = async () => {
    if (!item) return;
    const next = !item.is_favourite;
    setItem({ ...item, is_favourite: next });
    try {
      const saved = await api.updateItem(item.id, { is_favourite: next });
      setItem((i) => i && { ...i, is_favourite: saved.is_favourite, updated_at: saved.updated_at });
    } catch {
      setItem((i) => i && { ...i, is_favourite: !next });
    }
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!item) return;
    if (!name.trim()) return setMessage({ kind: "error", text: "Please give this piece a name." });
    if (!category) return setMessage({ kind: "error", text: "Please choose a category." });
    if (!colours.length) return setMessage({ kind: "error", text: "Pick at least one colour." });

    setSaving(true);
    setMessage(null);
    try {
      const saved = await api.updateItem(item.id, {
        name: name.trim(),
        category,
        subcategory,
        colours,
        season,
        occasions,
        brand: brand.trim() || null,
        ...(newPhoto ? { upload_id: newPhoto } : {}),
      });
      fill(saved);
      setMessage({ kind: "ok", text: "Saved. Your piece is up to date." });
    } catch (err) {
      setMessage({ kind: "error", text: err instanceof Error ? err.message : "Couldn't save your changes." });
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async () => {
    if (!item) return;
    setSaving(true);
    try {
      await api.deleteItem(item.id);
      router.replace("/wardrobe");
    } catch (err) {
      setMessage({ kind: "error", text: err instanceof Error ? err.message : "Couldn't delete this piece." });
      setSaving(false);
      setConfirmDelete(false);
    }
  };

  const backLink = (
    <Link href="/wardrobe" className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-ink">
      <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Back to My Wardrobe
    </Link>
  );

  if (notFound) {
    return (
      <>
        {backLink}
        <p className="mt-10 font-serif text-2xl text-ink">We couldn’t find that piece.</p>
        <p className="mt-2 text-sm text-muted">It may have been removed from your wardrobe.</p>
      </>
    );
  }
  if (!item) {
    return message ? <p className="text-sm text-red-600">{message.text}</p> : <p className="py-20 text-center text-sm text-muted">Finding your piece…</p>;
  }

  const subcategories = options?.categories.find((c) => c.name === category)?.subcategories ?? [];
  const imageSrc = newPhoto ? uploadPreviewUrl(newPhoto) : itemImageUrl(item.id, item.updated_at);

  return (
    <>
      {backLink}
      <h1 className="mt-6 font-serif text-[2rem] leading-tight text-ink sm:text-[2.6rem]">A piece worth knowing.</h1>
      <p className="mt-3 text-sm text-muted sm:text-[15px]">Every detail, right where you need it.</p>

      <form onSubmit={onSubmit} noValidate className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,500px)_1fr] lg:gap-8">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-canvas">
            {/* eslint-disable-next-line @next/next/no-img-element -- private, auth-checked API image */}
            <img src={imageSrc} alt={item.name} className="h-full w-full object-contain p-8 mix-blend-multiply sm:p-12" />
            <button
              type="button"
              onClick={toggleFavourite}
              aria-pressed={item.is_favourite}
              aria-label={item.is_favourite ? "Remove from favourites" : "Add to favourites"}
              className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-blush transition-transform active:scale-90"
            >
              <Heart className={`h-5 w-5 text-rose ${item.is_favourite ? "fill-rose" : ""}`} strokeWidth={1.5} />
            </button>
            {newPhoto && (
              <span className="absolute bottom-4 left-4 rounded-full bg-white px-3 py-1 text-[11px] text-ink shadow-sm">
                New photo · press Update to keep it
              </span>
            )}
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-4 py-3 text-sm font-semibold text-ink hover:border-rose/50 disabled:opacity-60"
            >
              <ImageUp className="h-4 w-4" aria-hidden /> {uploading ? "Uploading…" : "Replace Image"}
            </button>
            <p className="text-[11px] text-muted">Added {formatDate(item.created_at)}</p>
            <input
              ref={fileInput}
              type="file"
              accept={ACCEPTED}
              className="sr-only"
              aria-label="Choose a new photo"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) replacePhoto(file);
                e.target.value = "";
              }}
            />
          </div>

          <section className="mt-5 rounded-2xl border border-line bg-white p-5 sm:p-6">
            <h2 className="font-serif text-xl text-ink sm:text-2xl">
              {item.is_favourite ? "A quiet wardrobe hero." : "Ready for its moment."}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {item.is_favourite
                ? "One of your favourites. Outfit ideas will lean on it when you’re planning your week."
                : "Not in any saved outfits yet. Once Outfit Ideas arrives, you’ll see every way this piece can shine."}
            </p>
          </section>
          <p className="mt-5 hidden items-center gap-2 text-[11px] text-muted lg:flex">
            <Lock className="h-3.5 w-3.5" aria-hidden /> Only you can see your wardrobe.
          </p>
        </div>

        <section className="self-start rounded-2xl border border-line bg-white p-5 sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-serif text-2xl text-ink sm:text-[2rem]">{item.name}</h2>
            {item.is_favourite && (
              <span className="mt-1 shrink-0 rounded-full border border-rose/60 bg-blush px-3 py-1 text-[11px] text-ink">Favourite</span>
            )}
          </div>

          {message && (
            <p
              role={message.kind === "error" ? "alert" : "status"}
              className={`mt-5 rounded-lg border px-3.5 py-3 text-xs ${
                message.kind === "error" ? "border-red-200 bg-red-50 text-red-600" : "border-sage-dark/20 bg-sage text-ink"
              }`}
            >
              {message.text}
            </p>
          )}

          <div className="mt-6 space-y-6">
            <div>
              <label htmlFor="item-name" className="mb-2 block text-xs font-semibold text-ink">
                Item name
              </label>
              <input id="item-name" value={name} maxLength={120} onChange={(e) => setName(e.target.value)} className={inputClass} />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <SelectField
                id="category"
                label="Category"
                placeholder="Choose a category"
                value={category}
                options={options?.categories.map((c) => c.name) ?? [item.category]}
                onChange={(v) => {
                  setCategory(v);
                  setSubcategory(null);
                }}
              />
              <SelectField
                id="subcategory"
                label="Subcategory"
                value={subcategory}
                options={subcategories}
                onChange={setSubcategory}
                disabled={!category}
                placeholder={category ? `Type of ${category.toLowerCase()}` : "Choose a category first"}
              />
            </div>

            <ColourPicker options={options?.colours ?? []} selected={colours} onChange={setColours} />

            <SelectField
              id="season"
              label="Season"
              value={season}
              options={options?.seasons ?? [season]}
              onChange={(v) => setSeason(v ?? "All seasons")}
            />

            <TagPicker label="Occasions" options={options?.occasions ?? []} selected={occasions} onChange={setOccasions} />

            <div>
              <label htmlFor="brand" className="mb-2 block text-xs font-semibold text-ink">
                Brand
              </label>
              <input
                id="brand"
                value={brand}
                maxLength={80}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Optional"
                className={inputClass}
              />
            </div>
          </div>

          <p className="mt-6 border-b border-line pb-6 text-[11px] text-muted">Owner · {user.full_name} · Personal wardrobe</p>

          {confirmDelete ? (
            <div role="alertdialog" aria-label="Confirm delete" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4">
              <p className="text-sm font-semibold text-ink">Remove {item.name} from your wardrobe?</p>
              <p className="mt-1 text-xs text-muted">The photo and details will be deleted. This can’t be undone.</p>
              <div className="mt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-lg border border-line bg-white px-4 py-2.5 text-xs font-semibold text-ink"
                >
                  Keep it
                </button>
                <button
                  type="button"
                  onClick={onDelete}
                  disabled={saving}
                  className="rounded-lg bg-red-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  Yes, delete
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-6 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-4 py-3 text-sm font-semibold text-ink transition-colors hover:border-red-300 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" aria-hidden /> Delete Item
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                aria-busy={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-rose px-5 py-3 text-sm font-semibold text-ink transition-all hover:bg-rose-dark hover:text-white active:scale-[0.98] disabled:opacity-60"
              >
                <Check className="h-4 w-4" aria-hidden /> {saving ? "Saving…" : "Update Item"}
              </button>
            </div>
          )}
        </section>
      </form>
    </>
  );
}
