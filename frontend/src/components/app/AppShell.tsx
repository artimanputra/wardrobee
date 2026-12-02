"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import MobileNav from "./MobileNav";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import { SetUserContext, UserContext } from "./UserContext";
import { api, type User } from "@/lib/api";

/** Layout for every signed-in page: checks the session, then shows sidebar + top bar. */
export default function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    Promise.all([api.me(), api.getPreferences()])
      .then(([me, prefs]) => {
        // App pages open only once onboarding is finished.
        if (!prefs.completed_at) router.replace("/onboarding");
        else setUser(me);
      })
      .catch(() => router.replace("/login"));
  }, [router]);

  const logout = async () => {
    await api.logout().catch(() => undefined);
    router.replace("/login");
  };

  if (!user) {
    return <div className="grid min-h-screen place-items-center bg-ivory text-sm text-muted">Loading your wardrobe…</div>;
  }

  return (
    <UserContext.Provider value={user}>
      <SetUserContext.Provider value={setUser}>
      <div className="flex min-h-screen bg-ivory">
        <Sidebar onLogout={logout} />
        <div className="min-w-0 flex-1 px-4 pb-28 pt-5 sm:px-8 lg:px-10 lg:pb-12 lg:pt-7">
          <div className="mx-auto max-w-[1140px]">
            <TopBar />
            <main className="mt-8 lg:mt-14">{children}</main>
          </div>
        </div>
        <MobileNav onLogout={logout} />
      </div>
      </SetUserContext.Provider>
    </UserContext.Provider>
  );
}
