import { Star } from "lucide-react";

export interface TestimonialCardProps {
  quote: string;
  name: string;
  role: string;
}

export default function TestimonialCard({ quote, name, role }: TestimonialCardProps) {
  return (
    <figure className="flex h-full flex-col rounded-xl bg-ivory p-6 lg:p-7">
      <div className="flex gap-1" role="img" aria-label="5 out of 5 stars">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} className="h-3 w-3 fill-rose text-rose" aria-hidden />
        ))}
      </div>
      <blockquote className="mt-5 flex-1 font-serif text-[15px] leading-relaxed text-ink">&ldquo;{quote}&rdquo;</blockquote>
      <figcaption className="mt-6">
        <p className="text-xs font-semibold text-ink">{name}</p>
        <p className="mt-1 text-[11px] text-muted">{role}</p>
      </figcaption>
    </figure>
  );
}
