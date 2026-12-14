import { BlockedActions } from "./actions";

export const metadata = { title: "Account blocked | TwinScent" };

export default function BlockedPage() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <h1 className="mb-2 text-2xl font-semibold" style={{ fontFamily: "var(--font-playfair)" }}>Your account is blocked</h1>
      <p className="mb-6 text-sm text-muted-foreground">
        An administrator has restricted this account, so protected features are unavailable.
      </p>
      <BlockedActions />
    </main>
  );
}
