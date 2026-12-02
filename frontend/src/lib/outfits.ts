/** Outfit roles and choices. Roles mirror backend/src/core/outfits/constants.py. */
import {
  Briefcase,
  Coffee,
  Croissant,
  Crown,
  Flower2,
  Gem,
  GraduationCap,
  Heart,
  PartyPopper,
  Plane,
  type LucideIcon,
} from "lucide-react";

export type Role = "top" | "bottom" | "one_piece" | "layer" | "footwear" | "bag" | "jewellery" | "accessory";

const LAYERS = new Set(["Blazer", "Jacket", "Coat", "Cardigan", "Dupatta"]);
const ETHNIC_ONE_PIECE = new Set(["Saree", "Lehenga", "Salwar suit", "Kurta set"]);

export function roleFor(category: string, subcategory: string | null): Role {
  if (subcategory && LAYERS.has(subcategory)) return "layer";
  switch (category) {
    case "Tops":
      return "top";
    case "Bottoms":
    case "Jeans & Trousers":
      return "bottom";
    case "Dresses":
      return "one_piece";
    case "Ethnic Wear":
      return subcategory && ETHNIC_ONE_PIECE.has(subcategory) ? "one_piece" : "top";
    case "Shoes":
    case "Heels":
      return "footwear";
    case "Bags":
      return "bag";
    case "Jewellery":
      return "jewellery";
    default:
      return "accessory";
  }
}

/** How many of each role an outfit may hold. */
export const ROLE_LIMITS: Record<Role, number> = {
  top: 1,
  bottom: 1,
  one_piece: 1,
  layer: 1,
  footwear: 1,
  bag: 1,
  jewellery: 2,
  accessory: 2,
};

/** Builder sections, in display order. */
export const BUILDER_SECTIONS: { title: string; role: Role; note?: string }[] = [
  { title: "Tops", role: "top" },
  { title: "Bottoms", role: "bottom" },
  { title: "Dresses", role: "one_piece", note: "Adding a dress replaces the selected top and bottom." },
  { title: "Layers", role: "layer" },
  { title: "Shoes", role: "footwear" },
  { title: "Bags", role: "bag" },
  { title: "Jewellery", role: "jewellery" },
  { title: "Accessories", role: "accessory" },
];

/** Pieces shown large on the left of a collage; the rest stack on the right. */
export const MAIN_ROLES = new Set<string>(["one_piece", "top", "bottom"]);

export function outfitProblem(roles: string[]): string | null {
  const has = (r: string) => roles.includes(r);
  if (has("one_piece")) return has("bottom") ? "A dress doesn’t need a separate bottom." : null;
  if (!has("top") || !has("bottom")) return "Add a top and a bottom, or a dress.";
  return null;
}

export const OCCASIONS: { label: string; icon: LucideIcon }[] = [
  { label: "Office", icon: Briefcase },
  { label: "College", icon: GraduationCap },
  { label: "Casual", icon: Coffee },
  { label: "Brunch", icon: Croissant },
  { label: "Date night", icon: Heart },
  { label: "Party", icon: PartyPopper },
  { label: "Wedding", icon: Gem },
  { label: "Vacation", icon: Plane },
  { label: "Festive", icon: Flower2 },
  { label: "Formal", icon: Crown },
];

export const STYLES = ["Classic & minimal", "Relaxed", "Romantic", "Contemporary", "Ethnic fusion", "Bold & playful"];
export const DRESS_CODES = ["Casual", "Smart casual", "Business", "Formal", "Traditional", "Black tie"];
export const WEATHER = ["Hot", "Warm", "Mild", "Cool", "Cold", "Rainy", "Humid"];

/** "date night" → "Date Night" for chips and headings. */
export const titleCase = (s: string) => s.replace(/\b\w/g, (c) => c.toUpperCase());
