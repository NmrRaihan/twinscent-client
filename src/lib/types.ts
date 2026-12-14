export type Vendor = {
  _id: string;
  name: string;
  businessName?: string;
  image?: string;
  isPremium?: boolean;
};

export type Perfume = {
  _id: string;
  itemName: string;
  brand: string;
  category: string;
  description: string;
  price: number;
  sizeMl: number;
  location: string;
  images: string[];
  status: "pending" | "approved" | "rejected" | "inactive";
  createdAt: string;
  vendor?: Vendor;
};

export type CategoryCount = { name: string; count: number };
