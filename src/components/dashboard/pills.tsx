"use client";

export function Pills({ options, value, onChange }: { options: readonly string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="mb-5 flex flex-wrap gap-2">
      {options.map((s) => (
        <button
          key={s || "all"}
          type="button"
          onClick={() => onChange(s)}
          className={`rounded-full border px-3.5 py-1.5 text-sm capitalize transition-colors ${
            value === s ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted"
          }`}
        >
          {s || "All"}
        </button>
      ))}
    </div>
  );
}
