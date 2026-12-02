import Image from "next/image";
import { Briefcase, CircleCheck, Circle, Heart, Shirt, Sparkles, Sun, Check } from "lucide-react";
import { ChoiceTile, SelectField } from "./Controls";
import { images } from "@/lib/images";
import {
  bottomSizes,
  colourOptions,
  fitOptions,
  occasionOptions,
  shoeSizes,
  styleOptions,
  topSizes,
} from "@/lib/onboarding";
import type { PreferencesInput } from "@/lib/api";

export type Answers = Omit<PreferencesInput, "complete">;

interface StepProps {
  answers: Answers;
  update: (patch: Partial<Answers>) => void;
}

const toggle = (list: string[], value: string) =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

export function WelcomeStep() {
  return (
    <>
      <div className="relative aspect-[16/7] overflow-hidden rounded-xl bg-canvas">
        <Image
          src={images.onboardingWelcome}
          alt="Calm walk-in wardrobe with neutral clothes on wooden hangers"
          fill
          priority
          sizes="(min-width:1024px) 750px, 100vw"
          className="object-cover"
        />
      </div>
      <ul className="mt-6 grid grid-cols-3 gap-4">
        {[
          { icon: Heart, label: "Share your style" },
          { icon: Shirt, label: "Add your pieces" },
          { icon: Sparkles, label: "Find your outfits" },
        ].map(({ icon: Icon, label }) => (
          <li key={label} className="text-xs text-ink sm:text-[13px]">
            <Icon className="h-5 w-5 text-rose" strokeWidth={1.5} aria-hidden />
            <p className="mt-3">{label}</p>
          </li>
        ))}
      </ul>
    </>
  );
}

export function StyleStep({ answers, update }: StepProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {styleOptions.map((o) => {
        const selected = answers.styles.includes(o.value);
        return (
          <ChoiceTile
            key={o.value}
            selected={selected}
            onToggle={() => update({ styles: toggle(answers.styles, o.value) })}
            className={`p-3 sm:p-4 ${selected ? "" : "!border-line"}`}
          >
            <div className="relative mx-auto aspect-[4/3] w-full">
              <Image src={o.image} alt="" fill sizes="200px" className="object-contain mix-blend-multiply" />
            </div>
            <span className="mt-3 flex items-center justify-between text-[13px] text-ink">
              {o.label}
              {selected ? <CircleCheck className="h-4 w-4" aria-hidden /> : <Circle className="h-4 w-4" aria-hidden />}
            </span>
          </ChoiceTile>
        );
      })}
    </div>
  );
}

export function ColoursStep({ answers, update }: StepProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
      {colourOptions.map((o) => {
        const selected = answers.colours.includes(o.value);
        return (
          <ChoiceTile
            key={o.value}
            selected={selected}
            onToggle={() => update({ colours: toggle(answers.colours, o.value) })}
            className="flex flex-col items-center px-3 pb-3 pt-4"
          >
            <span
              className="h-14 w-14 rounded-full border border-black/5 shadow-inner"
              style={{ background: o.hex }}
              aria-hidden
            />
            <span className="mt-3 text-[13px] text-ink">{o.label}</span>
            <Check className={`mt-2 h-4 w-4 text-rose ${selected ? "" : "invisible"}`} aria-hidden />
          </ChoiceTile>
        );
      })}
    </div>
  );
}

export function FitStep({ answers, update }: StepProps) {
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField id="top" label="Top size" value={answers.top_size} options={topSizes} onChange={(v) => update({ top_size: v })} />
        <SelectField
          id="bottom"
          label="Bottom size"
          value={answers.bottom_size}
          options={bottomSizes}
          onChange={(v) => update({ bottom_size: v })}
        />
        <SelectField id="shoe" label="Shoe size" value={answers.shoe_size} options={shoeSizes} onChange={(v) => update({ shoe_size: v })} />
        <div>
          <label htmlFor="height" className="mb-2 block text-xs font-semibold text-ink">
            Height
          </label>
          <div className="relative">
            <input
              id="height"
              type="number"
              inputMode="numeric"
              min={100}
              max={230}
              placeholder="165"
              value={answers.height_cm ?? ""}
              onChange={(e) => update({ height_cm: e.target.value ? Number(e.target.value) : null })}
              className="w-full rounded-lg border border-line bg-white px-3.5 py-3 pr-12 text-sm text-ink outline-none focus:border-rose focus:ring-2 focus:ring-rose/20"
            />
            <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-muted">cm</span>
          </div>
        </div>
      </div>
      <fieldset className="mt-7">
        <legend className="text-[13px] font-semibold text-ink">How do you like your clothes to fit?</legend>
        <div className="mt-4 flex flex-wrap gap-2">
          {fitOptions.map((o) => {
            const selected = answers.fit === o.value;
            return (
              <button
                key={o.value}
                type="button"
                aria-pressed={selected}
                onClick={() => update({ fit: selected ? null : o.value })}
                className={`rounded-full border px-3.5 py-1.5 text-xs text-ink transition-colors ${
                  selected ? "border-rose/60 bg-blush" : "border-transparent bg-ivory hover:border-line"
                }`}
              >
                {o.label}
              </button>
            );
          })}
        </div>
      </fieldset>
      <p className="mt-5 text-xs text-muted">
        No measurements needed. These preferences help shape suggestions, not define your style.
      </p>
    </>
  );
}

const occasionIcons: Record<string, typeof Sun> = { office: Briefcase, date_night: Heart };

export function OccasionsStep({ answers, update }: StepProps) {
  return (
    <>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {occasionOptions.map((o) => {
          const Icon = occasionIcons[o.value] ?? Sun;
          return (
            <ChoiceTile
              key={o.value}
              selected={answers.occasions.includes(o.value)}
              onToggle={() => update({ occasions: toggle(answers.occasions, o.value) })}
              className="flex flex-col items-center gap-3 py-6 text-center"
            >
              <Icon className="h-5 w-5 text-rose" strokeWidth={1.5} aria-hidden />
              <span className="text-xs text-ink">{o.label}</span>
            </ChoiceTile>
          );
        })}
      </div>
      <p className="mt-3 inline-block rounded-full bg-sage px-3 py-1.5 text-[11px] text-sage-dark">
        You can edit your preferences anytime
      </p>
    </>
  );
}
