"use client";

import { createContext, useContext } from "react";
import type { User } from "@/lib/api";

export const UserContext = createContext<User | null>(null);
/** Lets pages like Profile update the name shown in the sidebar and top bar. */
export const SetUserContext = createContext<(user: User) => void>(() => {});

export const useSetUser = () => useContext(SetUserContext);

/** The logged-in user. Only use inside the (app) layout, which guarantees one. */
export function useUser(): User {
  const user = useContext(UserContext);
  if (!user) throw new Error("useUser must be used inside AppShell");
  return user;
}

export function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");
}
