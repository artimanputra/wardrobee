import Image from "next/image";
import Link from "next/link";
import { images } from "@/lib/images";

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" aria-label="Wardrobee home" className={`inline-flex items-center ${className}`}>
      <Image src={images.logoTransparent} alt="wardrobee" width={120} height={28} priority className="h-7 w-auto" />
    </Link>
  );
}
