import { FadeIn } from "@/components/motion";
import { SectionHeading } from "@/components/section-heading";

const steps = [
  { n: "01", title: "Discover", text: "Browse and search by name, scent family or location, and sort by price." },
  { n: "02", title: "Order", text: "Choose your delivery date, add your address and a note, then place the order." },
  { n: "03", title: "Enjoy", text: "The boutique accepts your order and you can track its status from your dashboard." },
];

export function HowItWorks() {
  return (
    <section className="border-y bg-secondary/40">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Simple steps" title="How TwinScent Works" />
        <div className="grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <FadeIn key={s.n} delay={i * 0.1} className="h-full">
              <div className="relative h-full rounded-xl border bg-card p-6">
                <span className="font-display text-4xl font-semibold text-gold">{s.n}</span>
                <h3 className="font-display mt-3 text-xl font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
