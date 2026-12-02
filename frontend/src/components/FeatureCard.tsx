import type { LucideIcon } from "lucide-react";

export interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

export default function FeatureCard({ icon: Icon, title, description }: FeatureCardProps) {
  return (
    <article className="rounded-xl border border-line bg-white p-6 transition-shadow duration-300 hover:shadow-[0_12px_30px_-18px_rgba(48,44,41,0.3)] lg:p-7">
      <Icon className="h-5 w-5 text-rose" strokeWidth={1.4} aria-hidden />
      <h3 className="mt-6 font-serif text-lg text-ink">{title}</h3>
      <p className="mt-3 text-[13px] leading-relaxed text-muted">{description}</p>
    </article>
  );
}
