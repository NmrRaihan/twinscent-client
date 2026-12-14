import { Citrus, Droplets, Flame, Flower2, Gift, TreePine } from "lucide-react";

export const CATEGORY_META = [
  { name: "Floral", icon: Flower2, blurb: "Rose, jasmine and soft petals" },
  { name: "Woody & Musk", icon: TreePine, blurb: "Warm cedar, sandalwood and amber" },
  { name: "Oud & Oriental", icon: Flame, blurb: "Deep, smoky and opulent" },
  { name: "Fresh & Citrus", icon: Citrus, blurb: "Bright, clean and energising" },
  { name: "Attars & Oils", icon: Droplets, blurb: "Alcohol-free, long lasting oils" },
  { name: "Gift Sets & Minis", icon: Gift, blurb: "Discovery sets and gift boxes" },
] as const;
