import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[65vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <p className="font-display text-7xl font-semibold text-gold">404</p>
      <h1 className="font-display mt-2 text-2xl font-semibold">This page has evaporated</h1>
      <p className="mt-2 text-sm text-muted-foreground">The page you are looking for does not exist or has moved.</p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className={buttonVariants()}>Back to home</Link>
        <Link href="/perfumes" className={buttonVariants({ variant: "outline" })}>Browse perfumes</Link>
      </div>
    </main>
  );
}
