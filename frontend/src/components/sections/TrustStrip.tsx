import { Check } from "lucide-react";

const items = ["Thoughtfully organized", "Personally styled", "Privately yours", "Mindfully worn"];

export default function TrustStrip() {
  return (
    <section aria-label="Benefits" className="border-y border-line bg-white">
      <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-y-3 px-4 py-5 sm:px-6 md:grid-cols-4 lg:px-8">
        {items.map((item) => (
          <li key={item} className="flex items-center justify-center gap-2 text-xs text-ink/80">
            <Check className="h-3.5 w-3.5 text-sage-dark" aria-hidden /> {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
