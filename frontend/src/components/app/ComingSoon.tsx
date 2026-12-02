import type { LucideIcon } from "lucide-react";

interface ComingSoonProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

/** Temporary content for tabs that haven't been built yet. */
export default function ComingSoon({ icon: Icon, title, description }: ComingSoonProps) {
  return (
    <section className="rounded-2xl border border-line bg-white px-6 py-16 text-center">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-sage">
        <Icon className="h-5 w-5 text-sage-dark" strokeWidth={1.5} aria-hidden />
      </span>
      <h1 className="mt-5 font-serif text-3xl text-ink sm:text-4xl">{title}</h1>
      <p className="mx-auto mt-3 max-w-md text-sm text-muted">{description}</p>
      <p className="mt-6 inline-block rounded-full bg-blush px-3 py-1.5 text-[11px] text-rose-dark">Coming soon</p>
    </section>
  );
}
