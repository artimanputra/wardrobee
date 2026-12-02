import Image from "next/image";
import { Heart } from "lucide-react";
import Eyebrow from "../ui/Eyebrow";
import { images } from "@/lib/images";

const pieces = [
  { name: "Ivory silk shirt", tags: ["Tops", "Ivory"], dot: "#efe9dc", src: images.silkShirt },
  { name: "Tailored cream trousers", tags: ["Jeans & Trousers", "Cream"], dot: "#e6dcc7", src: images.creamTrousers },
  { name: "Everyday tan tote", tags: ["Bags", "Tan"], dot: "#b9824f", src: images.tanTote },
];

const steps = [
  { title: "Upload", text: "Snap a photo or upload your favourite pieces. A clean background lets each item shine." },
  { title: "Organize", text: "Add a few details. Create a wardrobe that makes sense to you." },
  { title: "Discover", text: "Tell us your plans. Meet new combinations of clothes you already love." },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-ivory pb-20 lg:pb-24">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
        <div className="rounded-2xl border border-line bg-white p-4 shadow-[0_20px_50px_-35px_rgba(48,44,41,0.35)] sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-serif text-lg text-ink">A space for every piece</h3>
            <span className="shrink-0 rounded-full bg-sage px-2.5 py-1 text-[10px] text-sage-dark">
              Your private wardrobe
            </span>
          </div>
          <ul className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
            {pieces.map((p) => (
              <li key={p.name} className="overflow-hidden rounded-lg border border-line">
                <div className="relative aspect-square bg-canvas">
                  <Image src={p.src} alt={p.name} fill sizes="(min-width:1024px) 160px, 30vw" className="object-cover" />
                  <span className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-white shadow-sm">
                    <Heart className="h-3 w-3 text-ink" aria-label="Favourite" />
                  </span>
                </div>
                <div className="p-2 sm:p-3">
                  <p className="text-[11px] font-medium leading-tight text-ink sm:text-xs">{p.name}</p>
                  <p className="mt-1.5 flex items-center gap-1 text-[9px] text-muted sm:text-[10px]">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: p.dot }} aria-hidden />
                    {p.tags.join(" · ")}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <Eyebrow>Your wardrobe, reimagined</Eyebrow>
          <h2 className="mt-3 max-w-md font-serif text-3xl leading-snug text-ink sm:text-[2.1rem]">
            From wardrobe chaos to everyday ease.
          </h2>
          <ol className="mt-8 space-y-6">
            {steps.map((s, i) => (
              <li key={s.title} className="flex gap-5">
                <span className="font-serif text-lg text-rose">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="text-sm font-semibold text-ink">{s.title}</h3>
                  <p className="mt-1 max-w-sm text-[13px] leading-relaxed text-muted">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
