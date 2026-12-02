import {
  Bookmark,
  CalendarDays,
  CirclePlus,
  LayoutGrid,
  PanelsTopLeft,
  Shirt,
  Sparkles,
  UserRound,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  short?: string;
}

/** Signed-in app tabs. Add a page under src/app/(app)/ and list it here. */
export const appNav: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutGrid, short: "Home" },
  { label: "My Wardrobe", href: "/wardrobe", icon: Shirt, short: "Wardrobe" },
  { label: "Add Items", href: "/add-items", icon: CirclePlus, short: "Add" },
  { label: "Outfit Ideas", href: "/outfit-ideas", icon: Sparkles, short: "Ideas" },
  { label: "Outfit Builder", href: "/outfit-builder", icon: PanelsTopLeft },
  { label: "Saved Outfits", href: "/outfits", icon: Bookmark },
  { label: "Calendar", href: "/calendar", icon: CalendarDays },
  { label: "Profile", href: "/profile", icon: UserRound },
];

/** First four tabs sit in the mobile bottom bar; the rest live behind "Menu". */
export const mobileTabs = appNav.slice(0, 4);
