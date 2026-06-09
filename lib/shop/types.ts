import type {
  DeliveryStatus,
  OrderStatus,
  PaymentStatus,
} from "@/lib/shop/status";

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string;
};

export type Product = {
  id: string;
  categoryId: string | null;
  categoryName: string;
  categorySlug: string;
  slug: string;
  name: string;
  description: string;
  details: string;
  shortDescription: string;
  longDescription: string;
  brand: string;
  audience: string;
  compareAtPrice: number | null;
  tags: string[];
  metaTitle: string;
  metaDescription: string;
  price: number;
  stock: number;
  imageUrl: string;
  imageUrls: string[];
  material: string;
  color: string;
  sku: string;
  featured: boolean;
  active: boolean;
};

export type CartItem = {
  productId: string;
  quantity: number;
};

export type Order = {
  id: string;
  publicToken: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  deliveryStatus: DeliveryStatus;
  total: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  city: string;
  address: string;
  deliveryNote: string | null;
  adminNote: string | null;
  emailStatus: string;
  stockDecrementedAt: string | null;
  stockRestoredAt: string | null;
  createdAt: string;
  items: OrderItem[];
};

export type OrderItem = {
  id: string;
  productId: string | null;
  productName: string;
  productImage: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export type ProfileRole = "customer" | "admin";

export type CustomerAddress = {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  city: string;
  addressLine: string;
  deliveryNote: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CustomerProfile = {
  id: string;
  email: string;
  fullName: string;
  role: ProfileRole;
  phone: string;
  city: string;
  birthDate: string;
  newsletterOptIn: boolean;
  eventsOptIn: boolean;
  createdAt: string;
};

export type AdminProfile = {
  id: string;
  email: string;
  fullName: string;
  role: ProfileRole;
  isChief: boolean;
  createdAt: string;
};

export type AdminTask = {
  id: string;
  adminEmail: string;
  title: string;
  description: string;
  status: "sent" | "failed" | "not_configured";
  createdAt: string;
};

export type AuditLog = {
  id: string;
  actorUserId: string | null;
  action: string;
  targetUserId: string | null;
  targetType: string;
  targetId: string;
  metadata: Record<string, unknown>;
  createdAt: string;
};

export type EmailLog = {
  id: string;
  recipient: string;
  emailType: string;
  status: "pending" | "sent" | "failed" | "not_configured" | "skipped";
  provider: string;
  providerMessageId: string | null;
  errorMessage: string | null;
  createdAt: string;
};
