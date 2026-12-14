import { BadgeCheck, Gift, Lock, Truck } from "lucide-react";
import { FadeIn } from "@/components/motion";
import { SectionHeading } from "@/components/section-heading";

const reasons = [
  { icon: BadgeCheck, title: "Authentic & verified", text: "Every listing is reviewed by our team before it appears, so you only see genuine fragrances." },
  { icon: Lock, title: "Secure ordering", text: "Your details stay protected and boutiques are paid through a trusted, verified payment flow." },
  { icon: Truck, title: "Delivered on your date", text: "Pick the delivery date that suits you and add your address and instructions at checkout." },
  { icon: Gift, title: "Gift-ready", text: "Add a personal note to any order, and explore gift sets and minis for every occasion." },
];

export function WhyChoose() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="Why TwinScent" title="Why Choose TwinScent?" subtitle="A marketplace built around trust, choice and a little luxury." />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {reasons.map(({ icon: Icon, title, text }, i) => (
          <FadeIn key={title} delay={i * 0.07} className="h-full">
            <div className="h-full rounded-xl border bg-card p-6">
              <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="font-display text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </div>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}
