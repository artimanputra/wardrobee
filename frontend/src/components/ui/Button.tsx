import Link from "next/link";
import type { ReactNode } from "react";

interface ButtonProps {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
  size?: "sm" | "md";
  className?: string;
}

const variants = {
  primary: "bg-rose text-white shadow-sm hover:bg-rose-dark",
  secondary: "border border-line bg-white text-ink hover:border-rose/60 hover:text-rose",
};

export default function Button({ href, children, variant = "primary", size = "md", className = "" }: ButtonProps) {
  const sizing = size === "sm" ? "px-4 py-2 text-xs" : "px-5 py-3 text-sm";
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose ${sizing} ${variants[variant]} ${className}`}
    >
      {children}
    </Link>
  );
}
