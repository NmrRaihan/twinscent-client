import Link from "next/link";

/** Same size/style everywhere (navbar + footer) */
export function Logo() {
  return (
    <Link href="/" className="inline-flex items-center gap-2" aria-label="TwinScent home">
      <span className="relative flex h-8 w-9 items-center" aria-hidden>
        <span className="absolute left-0 h-7 w-7 rounded-full border-2 border-gold" />
        <span className="absolute left-3 h-7 w-7 rounded-full border-2 border-gold bg-gold/20" />
      </span>
      <span className="font-display text-2xl font-semibold tracking-tight">TwinScent</span>
    </Link>
  );
}
