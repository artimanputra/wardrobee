"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Area } from "react-easy-crop";
import { Check, Lock, X } from "lucide-react";
import { useUser } from "@/components/app/UserContext";
import ColourPicker from "@/components/items/ColourPicker";
import ImagePreview, { type Rotation } from "@/components/items/ImagePreview";
import TagPicker from "@/components/items/TagPicker";
import UploadDropzone, { MAX_MB } from "@/components/items/UploadDropzone";
import { SelectField } from "@/components/onboarding/Controls";
import { api, ApiError, itemImageUrl, uploadPreviewUrl, type Colour, type Item, type ItemOptions } from "@/lib/api";

const ORDINALS = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"];
const ordinal = (n: number) => ORDINALS[n - 1] ?? `${n}th`;

const inputClass =
  "w-full rounded-lg border border-line bg-white px-3.5 py-3 text-sm text-ink placeholder:text-muted/70 outline-none focus:border-rose focus:ring-2 focus:ring-rose/20";

type Errors = Partial<Record<"photo" | "name" | "category" | "colours" | "form", string>>;

export default function AddItemsPage() {
  const user = useUser();
  const router = useRouter();
  const firstName = user.full_name.split(" ")[0];

  const [options, setOptions] = useState<ItemOptions | null>(null);
  const [upload, setUpload] = useState<{ id: string; label: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [rotation, setRotation] = useState<Rotation>(0);
  const [crop, setCrop] = useState<Area | null>(null);

  const [name, setName] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [subcategory, setSubcategory] = useState<string | null>(null);
  const [colours, setColours] = useState<Colour[]>([]);
  const [season, setSeason] = useState("All seasons");
  const [occasions, setOccasions] = useState<string[]>([]);
  const [brand, setBrand] = useState("");

  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  // Last saved piece, shown as a confirmation above a fresh form.
  const [saved, setSaved] = useState<Item | null>(null);

  useEffect(() => {
    api
      .itemOptions()
      .then(setOptions)
      .catch((err) => setErrors({ form: err instanceof Error ? err.message : "Couldn't load the form." }));
  }, []);

  const onFile = async (file: File) => {
    if (file.size > MAX_MB * 1024 * 1024) {
      setErrors({ photo: `That photo is over ${MAX_MB} MB.` });
      return;
    }
    setUploading(true);
    setErrors({});
    try {
      const res = await api.uploadItemPhoto(file);
      setUpload({ id: res.upload_id, label: `${file.name} · ${(file.size / 1024 / 1024).toFixed(1)} MB` });
      setRotation(0);
      setCrop(null);
      // Suggest a name from the file, e.g. "ivory-silk-shirt.jpg" → "Ivory silk shirt".
      if (!name) {
        const guess = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
        if (guess && !/^(img|dsc|photo|image)\s?\d/i.test(guess)) setName(guess.charAt(0).toUpperCase() + guess.slice(1));
      }
    } catch (err) {
      setErrors({ photo: err instanceof Error ? err.message : "Upload failed." });
    } finally {
      setUploading(false);
    }
  };

  const reset = () => {
    setUpload(null);
    setRotation(0);
    setCrop(null);
    setName("");
    setCategory(null);
    setSubcategory(null);
    setColours([]);
    setSeason("All seasons");
    setOccasions([]);
    setBrand("");
    setErrors({});
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (!upload) next.photo = "Please add a photo of this piece.";
    if (!name.trim()) next.name = "Please give this piece a name.";
    if (!category) next.category = "Please choose a category.";
    if (!colours.length) next.colours = "Pick at least one colour.";
    setErrors(next);
    if (Object.keys(next).length || !upload || !category) return;

    setSaving(true);
    try {
      const item = await api.createItem({
        upload_id: upload.id,
        name: name.trim(),
        category,
        subcategory,
        colours,
        season,
        occasions,
        brand: brand.trim() || null,
        rotation,
        crop: crop && { x: Math.round(crop.x), y: Math.round(crop.y), width: Math.round(crop.width), height: Math.round(crop.height) },
      });
      reset();
      setSaved(item);
      setOptions((o) => o && { ...o, item_count: o.item_count + 1 });
      api.itemOptions().then(setOptions).catch(() => undefined); // pick up any new custom colours/tags
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setErrors({ form: err instanceof ApiError || err instanceof Error ? err.message : "Couldn't save this piece." });
    } finally {
      setSaving(false);
    }
  };

  const count = options?.item_count ?? 0;
  const firstTime = options !== null && count === 0;
  const subcategories = options?.categories.find((c) => c.name === category)?.subcategories ?? [];

  return (
    <>
      {saved && (
        <div
          role="status"
          className="mb-6 flex items-center gap-3 rounded-xl border border-sage-dark/20 bg-sage px-4 py-3 text-sm text-ink"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- private, auth-checked API image */}
          <img src={itemImageUrl(saved.id)} alt="" className="h-11 w-11 shrink-0 rounded-lg bg-white object-contain" />
          <p className="min-w-0 flex-1">
            <span className="font-semibold">{saved.name}</span> is in your wardrobe.{" "}
            <span className="text-muted">Add the next piece below.</span>
          </p>
          <Link href="/wardrobe" className="shrink-0 text-xs font-semibold text-sage-dark hover:underline">
            View wardrobe
          </Link>
          <button type="button" onClick={() => setSaved(null)} aria-label="Dismiss" className="shrink-0 text-muted hover:text-ink">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      <h1 className="font-serif text-[2rem] leading-tight text-ink sm:text-[2.6rem]">
        {firstTime ? "Let’s start with a favourite." : "A new home for a favourite piece."}
      </h1>
      <p className="mt-3 text-sm text-muted sm:text-[15px]">
        {firstTime
          ? `Welcome, ${firstName}. Your first piece is the start of something lovely — pick one you reach for often.`
          : `${upload ? "Upload draft · " : ""}Your ${ordinal(count + 1)} piece, ready to join your private wardrobe.`}
      </p>

      {firstTime && !upload && (
        <ol className="mt-6 grid gap-3 rounded-2xl bg-sage p-5 text-xs text-ink/85 sm:grid-cols-3">
          {[
            "Lay it flat or hang it on a plain wall, in soft daylight.",
            "Snap or upload one piece per photo.",
            "Add a few details. You can change them anytime.",
          ].map((tip, i) => (
            <li key={tip} className="flex gap-3">
              <span className="font-serif text-lg text-sage-dark">0{i + 1}</span> {tip}
            </li>
          ))}
        </ol>
      )}

      <form onSubmit={onSubmit} noValidate className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,470px)_1fr]">
        <div className="space-y-5">
          <UploadDropzone onFile={onFile} uploading={uploading} compact={!!upload} />
          {errors.photo && (
            <p role="alert" className="text-xs text-red-500">
              {errors.photo}
            </p>
          )}
          <ImagePreview
            src={upload ? uploadPreviewUrl(upload.id) : null}
            fileLabel={upload?.label ?? null}
            rotation={rotation}
            onRotate={setRotation}
            crop={crop}
            onCrop={setCrop}
          />
          <p className="hidden items-center gap-2 text-[11px] text-muted lg:flex">
            <Lock className="h-3.5 w-3.5" aria-hidden /> Only you can see your wardrobe.
          </p>
        </div>

        <section className="rounded-2xl border border-line bg-white p-5 sm:p-7">
          <h2 className="font-serif text-2xl text-ink sm:text-[1.75rem]">The little details</h2>

          {errors.form && (
            <p role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-600">
              {errors.form}
            </p>
          )}

          <div className="mt-6 space-y-6">
            <div>
              <label htmlFor="item-name" className="mb-2 block text-xs font-semibold text-ink">
                Item name *
              </label>
              <input
                id="item-name"
                value={name}
                maxLength={120}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ivory silk shirt"
                className={inputClass}
              />
              {errors.name && <p className="mt-2 text-[11px] text-red-500">{errors.name}</p>}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <SelectField
                  id="category"
                  label="Category *"
                  value={category}
                  placeholder="Choose a category"
                  options={options?.categories.map((c) => c.name) ?? []}
                  onChange={(v) => {
                    setCategory(v);
                    setSubcategory(null);
                  }}
                />
                {errors.category && <p className="mt-2 text-[11px] text-red-500">{errors.category}</p>}
              </div>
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

            <ColourPicker options={options?.colours ?? []} selected={colours} onChange={setColours} error={errors.colours} />

            <SelectField
              id="season"
              label="Season"
              value={season}
              options={options?.seasons ?? ["All seasons"]}
              onChange={(v) => setSeason(v ?? "All seasons")}
            />

            <TagPicker label="Occasions" options={options?.occasions ?? []} selected={occasions} onChange={setOccasions} />

            <div>
              <label htmlFor="brand" className="mb-2 block text-xs font-semibold text-ink">
                Brand · optional
              </label>
              <input
                id="brand"
                value={brand}
                maxLength={80}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Massimo Dutti"
                className={inputClass}
              />
            </div>
          </div>

          <p className="mt-6 border-b border-line pb-6 text-[11px] text-muted">
            {upload
              ? `This is an unsaved upload preview. Saving will add this piece to ${firstName}’s private wardrobe.`
              : "Add a photo to get started. Nothing is saved until you press Save Item."}
          </p>

          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => (upload || name ? reset() : router.push("/dashboard"))}
              className="rounded-lg border border-line bg-white px-5 py-3 text-sm font-semibold text-ink hover:border-rose/50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              aria-busy={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-rose px-5 py-3 text-sm font-semibold text-ink transition-all hover:bg-rose-dark hover:text-white active:scale-[0.98] disabled:opacity-60"
            >
              <Check className="h-4 w-4" aria-hidden /> {saving ? "Saving…" : "Save Item"}
            </button>
          </div>
        </section>
      </form>
    </>
  );
}
