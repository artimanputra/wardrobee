import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { images } from "@/lib/images";

interface AuthLayoutProps {
  image: string;
  imageAlt: string;
  /** e.g. "Already part of Wardrobee?" */
  switchPrompt: string;
  switchLabel: string;
  switchHref: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}

export default function AuthLayout({
  image,
  imageAlt,
  switchPrompt,
  switchLabel,
  switchHref,
  title,
  subtitle,
  children,
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-ivory lg:grid lg:grid-cols-[45fr_55fr]">
      <aside className="relative aspect-[4/5] max-h-[75vh] w-full overflow-hidden sm:aspect-[4/3] lg:sticky lg:top-0 lg:aspect-auto lg:h-screen lg:max-h-none">
        <Image
          src={image}
          alt={imageAlt}
          fill
          priority
          sizes="(min-width:1024px) 45vw, 100vw"
          className="object-cover object-[center_20%] lg:object-center"
        />
        <Link href="/" aria-label="Wardrobee home" className="absolute left-4 top-4 sm:left-8 sm:top-8 lg:left-12 lg:top-12">
          <Image
            src={images.logoWhite}
            alt="wardrobee"
            width={212}
            height={67}
            className="h-11 w-auto rounded-xl shadow-sm sm:h-14 lg:h-[67px]"
          />
        </Link>
        <div className="absolute inset-x-12 bottom-12 hidden rounded-2xl bg-ivory p-8 shadow-lg lg:block">
          <p className="font-serif text-4xl leading-tight text-ink xl:text-[2.6rem]">A wardrobe that feels like you.</p>
          <p className="mt-4 text-base text-muted">Wear more. Worry less.</p>
        </div>
      </aside>

      <main className="flex items-center justify-center px-5 py-10 sm:px-8 lg:min-h-screen lg:py-16">
        <div className="w-full max-w-[570px]">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted">{switchPrompt}</span>
            <Link href={switchHref} className="font-medium text-rose transition-colors hover:text-rose-dark">
              {switchLabel}
            </Link>
          </div>
          <h1 className="mt-8 font-serif text-4xl text-ink sm:text-5xl">{title}</h1>
          <p className="mt-4 text-[15px] text-muted">{subtitle}</p>
          {children}
        </div>
      </main>
    </div>
  );
}
