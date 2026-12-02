import Link from "next/link";
import Logo from "./ui/Logo";
import { navLinks } from "@/lib/content";

const links = [
  ...navLinks.map((l) => ({ ...l, href: `/${l.href}` })),
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Contact", href: "/contact" },
];

export default function Footer() {
  return (
    <footer className="bg-ivory">
      <div className="mx-auto max-w-6xl px-4 pb-8 pt-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row">
          <div>
            <Logo />
            <p className="mt-3 text-[11px] text-muted">A more thoughtful way to get dressed.</p>
          </div>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-8 gap-y-3">
              {links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="text-[11px] text-ink/80 transition-colors hover:text-rose">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-14 flex flex-col justify-between gap-2 border-t border-line pt-6 text-[10px] text-muted sm:flex-row">
          <p>© 2026 Wardrobee. Made for the wardrobe you already love.</p>
          <p>Thoughtfully styled. Privately yours.</p>
        </div>
      </div>
    </footer>
  );
}
