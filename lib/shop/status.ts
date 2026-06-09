export const orderStatuses = [
  "pending",
  "confirmed",
  "preparing",
  "shipped",
  "delivered",
  "cancelled",
  "failed_delivery",
  "returned",
] as const;

export const paymentStatuses = ["unpaid", "paid", "refunded"] as const;

export const deliveryStatuses = [
  "pending",
  "preparing",
  "shipped",
  "delivered",
  "failed_delivery",
  "returned",
] as const;

export type OrderStatus = (typeof orderStatuses)[number];
export type PaymentStatus = (typeof paymentStatuses)[number];
export type DeliveryStatus = (typeof deliveryStatuses)[number];

export const orderStatusLabels: Record<OrderStatus, string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  preparing: "En préparation",
  shipped: "Expédiée",
  delivered: "Livrée",
  cancelled: "Annulée",
  failed_delivery: "Livraison échouée",
  returned: "Retournée",
};

export const paymentStatusLabels: Record<PaymentStatus, string> = {
  unpaid: "Non payé",
  paid: "Payé",
  refunded: "Remboursé",
};

export const deliveryStatusLabels: Record<DeliveryStatus, string> = {
  pending: "En attente",
  preparing: "En préparation",
  shipped: "Expédiée",
  delivered: "Livrée",
  failed_delivery: "Livraison échouée",
  returned: "Retournée",
};

export const orderStatusBadgeClasses: Record<OrderStatus, string> = {
  pending: "bg-accent-soft text-accent",
  confirmed: "bg-success/10 text-success",
  preparing: "bg-muted text-slate-700",
  shipped: "bg-blue-50 text-blue-700",
  delivered: "bg-success/10 text-success",
  cancelled: "bg-danger/10 text-danger",
  failed_delivery: "bg-danger/10 text-danger",
  returned: "bg-slate-200 text-slate-700",
};

export const paymentStatusBadgeClasses: Record<PaymentStatus, string> = {
  unpaid: "bg-accent-soft text-accent",
  paid: "bg-success/10 text-success",
  refunded: "bg-slate-200 text-slate-700",
};

export const deliveryStatusBadgeClasses: Record<DeliveryStatus, string> = {
  pending: "bg-accent-soft text-accent",
  preparing: "bg-muted text-slate-700",
  shipped: "bg-blue-50 text-blue-700",
  delivered: "bg-success/10 text-success",
  failed_delivery: "bg-danger/10 text-danger",
  returned: "bg-slate-200 text-slate-700",
};

export function isOrderStatus(value: string): value is OrderStatus {
  return orderStatuses.includes(value as OrderStatus);
}

export function isDeliveryStatus(value: string): value is DeliveryStatus {
  return deliveryStatuses.includes(value as DeliveryStatus);
}

export function isPaymentStatus(value: string): value is PaymentStatus {
  return paymentStatuses.includes(value as PaymentStatus);
}

export function isTerminalOrderStatus(status: OrderStatus) {
  return ["delivered", "cancelled", "failed_delivery", "returned"].includes(status);
}
