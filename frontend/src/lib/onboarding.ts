/** Onboarding choices. Keep values in sync with backend/src/core/preferences/constants.py. */
import { images } from "./images";

export const steps = ["Welcome", "Your style", "Your colours", "Sizes & fit · optional", "Your occasions"];

export const styleOptions = [
  { value: "minimal", label: "Minimal", image: images.silkShirt },
  { value: "classic", label: "Classic", image: images.creamTrousers },
  { value: "relaxed", label: "Relaxed", image: images.sageTop },
  { value: "romantic", label: "Romantic", image: images.blackDress },
  { value: "contemporary", label: "Contemporary", image: images.blueJeans },
  { value: "ethnic_fusion", label: "Ethnic fusion", image: images.ethnicFusion },
];

export const colourOptions = [
  { value: "ivory", label: "Ivory", hex: "#EEE7DA" },
  { value: "sage", label: "Sage", hex: "#A9B7A0" },
  { value: "black", label: "Black", hex: "#2E2C2A" },
  { value: "dusty_rose", label: "Dusty rose", hex: "#C58F96" },
  { value: "tan", label: "Tan", hex: "#B88B5A" },
  { value: "blue", label: "Blue", hex: "#768C9E" },
  { value: "burgundy", label: "Burgundy", hex: "#7A3A47" },
  { value: "white", label: "White", hex: "#FAFAF8" },
];

export const topSizes = ["XS", "S", "M", "L", "XL", "XXL"];
export const bottomSizes = ["24", "26", "28", "30", "32", "34", "36"];
export const shoeSizes = ["EU 35", "EU 36", "EU 37", "EU 38", "EU 39", "EU 40", "EU 41", "EU 42"];

export const fitOptions = [
  { value: "fitted", label: "Fitted" },
  { value: "regular", label: "Regular" },
  { value: "relaxed", label: "Relaxed" },
];

export const occasionOptions = [
  { value: "office", label: "Office" },
  { value: "college", label: "College" },
  { value: "casual", label: "Casual" },
  { value: "brunch", label: "Brunch" },
  { value: "date_night", label: "Date Night" },
  { value: "party", label: "Party" },
  { value: "wedding", label: "Wedding" },
  { value: "vacation", label: "Vacation" },
  { value: "festive", label: "Festive" },
  { value: "formal", label: "Formal" },
];
