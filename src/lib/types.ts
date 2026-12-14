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
  deactivatedBy?: string;
  vendor?: Vendor;
};

export type CategoryCount = { name: string; count: number };

export type OrderStatus = "pending" | "accepted" | "rejected" | "cancelled";

export type Order = {
  _id: string;
  itemId: string;
  deliveryDate: string;
  deliveryAddress: string;
  message: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt?: string;
  item?: { itemName: string; brand: string; images: string[]; price: number; sizeMl: number; category: string };
  vendor?: { name: string; businessName?: string; image?: string; email: string };
  customer?: { name: string; email: string; image?: string };
};

export type VendorStats = {
  totalItems: number;
  activeItems: number;
  pendingOrders: number;
  acceptedOrders: number;
  ordersByStatus: Record<OrderStatus, number>;
  plan: "free" | "premium";
  subscriptionExpiresAt: string | null;
  freeLimit: number;
  activeSlotsUsed: number;
};

export type Transaction = {
  _id: string;
  plan: string;
  amount: number;
  currency: string;
  status: string;
  stripeSessionId: string;
  createdAt: string;
  vendor?: { name: string; email: string; businessName?: string; image?: string };
};

export type CustomerStats = { total: number; pending: number; accepted: number; rejected: number; cancelled: number };

export type AdminStats = {
  totalUsers: number;
  totalVendors: number;
  totalCustomers: number;
  totalItems: number;
  pendingItems: number;
  totalTransactions: number;
  revenue: number;
  itemsByStatus: Record<string, number>;
};

export type AdminUser = {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: "admin" | "vendor" | "customer";
  isBlocked?: boolean;
  businessName?: string;
  subscriptionPlan?: string;
  subscriptionExpiresAt?: string;
  createdAt?: string;
};
