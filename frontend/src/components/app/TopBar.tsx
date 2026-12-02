"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell } from "lucide-react";
import Logo from "../ui/Logo";
import { initials, useUser } from "./UserContext";
import { appNav } from "@/lib/navigation";

const today = () =>
  new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

export default function TopBar() {
  const pathname = usePathname();
  const user = useUser();
  const page = appNav.find((n) => pathname.startsWith(n.href))?.label ?? "";

  return (
    <header className="flex items-center justify-between gap-4">
      {/* Mobile shows the logo; desktop has it in the sidebar. */}
      <Logo className="lg:hidden" />
      <nav aria-label="Breadcrumb" className="hidden text-xs text-muted lg:block">
        <span>My space</span>
        <span className="mx-2">/</span>
        <span className="text-ink/80">{page}</span>
      </nav>

      <div className="flex items-center gap-4 sm:gap-5">
        <span className="hidden text-xs text-muted sm:inline" suppressHydrationWarning>
          {today()}
        </span>
        <button type="button" aria-label="Notifications" className="rounded-md p-1 text-ink transition-colors hover:text-rose">
          <Bell className="h-5 w-5" strokeWidth={1.5} />
        </button>
        <Link
          href="/profile"
          aria-label="Profile"
          className="grid h-8 w-8 place-items-center rounded-full bg-blush text-[11px] text-ink transition-colors hover:bg-rose/30"
        >
          {initials(user.full_name)}
        </Link>
      </div>
    </header>
  );
}
