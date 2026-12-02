/**
 * Central image registry. Every asset lives in /public/images, exported
 * from the Figma design. Keep these filenames when re-exporting.
 */
const img = (name: string) => `/images/${name}.svg`;

export const images = {
  logoTransparent: img("logo-transparent"),

  logoWhite: img("logo-white"),
  authLogin: img("auth-login"),
  authSignup: img("auth-signup"),

  onboardingWelcome: img("onboarding-welcome"),
  ethnicFusion: img("ethnic-fusion"),

  hero: img("hero"),
  editorialWardrobe: img("editorial-wardrobe"),

  silkShirt: img("ivory-silk-shirt"),
  creamTrousers: img("cream-trousers"),
  tanTote: img("tan-tote"),

  brownHeels: img("brown-heels"),
  goldEarrings: img("gold-earrings"),
  sageTop: img("sage-top"),
  blueJeans: img("blue-jeans"),
  scarf: img("scarf"),
  blackDress: img("black-dress"),
  blackHeels: img("black-heels"),
  blackBag: img("black-bag"),
} as const;
