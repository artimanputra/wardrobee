"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Menu, X } from "lucide-react";
import { appNav, mobileTabs } from "@/lib/navigation";

const tabClass = "flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] transition-colors";

export default function MobileNav({ onLogout }: { onLogout: () => void }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  // Close the menu when the page changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-40 bg-ink/20 lg:hidden" onClick={() => setOpen(false)} aria-hidden />
      )}
      <div
        id="app-menu"
        inert={!open}
        className={`fixed inset-x-0 bottom-[60px] z-40 rounded-t-2xl border-t border-line bg-ivory px-4 pb-4 pt-3 shadow-[0_-12px_30px_-20px_rgba(48,44,41,0.4)] transition-transform duration-300 lg:hidden ${
          open ? "translate-y-0" : "translate-y-[120%]"
        }`}
      >
        <ul>
          {appNav.map(({ label, href, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm ${
                  isActive(href) ? "bg-blush font-semibold" : "text-ink/85"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden /> {label}
              </Link>
            </li>
          ))}
          <li className="mt-1 border-t border-line pt-1">
            <button type="button" onClick={onLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-ink/85">
              <LogOut className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden /> Log out
            </button>
          </li>
        </ul>
      </div>

      <nav aria-label="App" className="fixed inset-x-0 bottom-0 z-50 flex border-t border-line bg-white lg:hidden">
        {mobileTabs.map(({ short, label, href, icon: Icon }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`${tabClass} ${active ? "text-rose" : "text-ink/80"}`}
            >
              <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden />
              {short ?? label}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="app-menu"
          className={`${tabClass} ${open ? "text-rose" : "text-ink/80"}`}
        >
          {open ? <X className="h-5 w-5" strokeWidth={1.5} /> : <Menu className="h-5 w-5" strokeWidth={1.5} />}
          Menu
        </button>
      </nav>
    </>
  );
}
