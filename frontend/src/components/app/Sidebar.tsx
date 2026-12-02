"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Leaf, Lock, LogOut } from "lucide-react";
import Logo from "../ui/Logo";
import { initials, useUser } from "./UserContext";
import { appNav } from "@/lib/navigation";

export default function Sidebar({ onLogout }: { onLogout: () => void }) {
  const pathname = usePathname();
  const user = useUser();

  return (
    <aside className="sticky top-0 hidden h-screen w-56 shrink-0 flex-col overflow-y-auto border-r border-line bg-ivory px-5 py-8 lg:flex">
      <Logo className="px-1" />

      <nav aria-label="App" className="mt-9">
        <ul className="space-y-2">
          {appNav.map(({ label, href, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] transition-colors ${
                    active ? "bg-blush font-semibold text-ink" : "text-ink/85 hover:bg-white"
                  }`}
                >
                  <Icon className={`h-[18px] w-[18px] ${active ? "text-rose" : "text-ink/80"}`} strokeWidth={1.5} aria-hidden />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-10 rounded-xl bg-sage p-4">
        <Leaf className="h-5 w-5 text-sage-dark" strokeWidth={1.5} aria-hidden />
        <p className="mt-3 font-serif text-lg leading-snug text-ink">A little less new. A lot more you.</p>
        <p className="mt-3 text-[11px] leading-relaxed text-muted">Rediscover the possibilities in what you already own.</p>
      </div>

      <div className="mt-8 flex items-center gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blush text-xs text-ink">
          {initials(user.full_name)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold text-ink">{user.full_name}</p>
          <p className="mt-0.5 text-[10px] text-muted">Personal wardrobe</p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          aria-label="Log out"
          title="Log out"
          className="rounded-md p-1.5 text-muted transition-colors hover:bg-white hover:text-rose"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
      <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-muted">
        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden /> Only you can see your wardrobe.
      </p>
    </aside>
  );
}
