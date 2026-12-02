import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

const description =
  "Fall in love with what you already own. Organize your wardrobe, discover outfits made from your own clothes, and wear more while worrying less.";

export const metadata: Metadata = {
  metadataBase: new URL("https://wardrobee.app"),
  title: "Wardrobee — Wear more. Worry less.",
  description,
  keywords: ["digital wardrobe", "outfit planner", "personal stylist", "closet organizer"],
  openGraph: {
    title: "Wardrobee — Wear more. Worry less.",
    description,
    siteName: "Wardrobee",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Wardrobee — Wear more. Worry less.",
    description,
  },
};

export const viewport: Viewport = { themeColor: "#FAF7F2" };

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body>{children}</body>
    </html>
  );
}
