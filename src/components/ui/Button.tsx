import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
  className?: string;
};

const base =
  "inline-flex min-h-11 items-center justify-center rounded-md px-5 py-2 font-semibold transition-colors";
const variants = {
  primary: "bg-lagoon text-white hover:bg-lagoon-deep",
  secondary: "border border-lagoon text-lagoon hover:bg-tide",
};

/** The accent colour is reserved for booking: use variant="primary" only for "Book". */
export function Button({ href, children, variant = "primary", className = "" }: Props) {
  return (
    <Link href={href} className={`${base} ${variants[variant]} ${className}`}>
      {children}
    </Link>
  );
}
