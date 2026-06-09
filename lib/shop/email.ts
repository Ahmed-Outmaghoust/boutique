import { Resend } from "resend";

import type { Order } from "@/lib/shop/types";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatPriceMAD } from "@/lib/utils";

export type EmailType =
  | "ORDER_CONFIRMED_CLIENT"
  | "ORDER_CANCELLED_CLIENT"
  | "TASK_ASSIGNED_ADMIN"
  | "ADMIN_INVITATION";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function logEmail(input: {
  recipient: string;
  emailType: EmailType;
  status: "sent" | "failed" | "not_configured" | "skipped";
  providerMessageId?: string | null;
  errorMessage?: string | null;
  metadata?: Record<string, unknown>;
}) {
  const admin = createAdminClient();
  if (!admin) return;

  await admin.from("email_logs").insert({
    recipient: input.recipient,
    email_type: input.emailType,
    status: input.status,
    provider: "resend",
    provider_message_id: input.providerMessageId ?? null,
    error_message: input.errorMessage ?? null,
    metadata: input.metadata ?? {},
  });
}

async function sendEmail(input: {
  recipient: string;
  emailType: EmailType;
  subject: string;
  html: string;
  metadata?: Record<string, unknown>;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;

  if (!apiKey || !from) {
    await logEmail({
      recipient: input.recipient,
      emailType: input.emailType,
      status: "not_configured",
      metadata: input.metadata,
    });
    return "not_configured" as const;
  }

  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send({
    from,
    to: input.recipient,
    subject: input.subject,
    html: input.html,
  });

  await logEmail({
    recipient: input.recipient,
    emailType: input.emailType,
    status: error ? "failed" : "sent",
    providerMessageId: data?.id ?? null,
    errorMessage: error?.message ?? null,
    metadata: input.metadata,
  });

  return error ? ("failed" as const) : ("sent" as const);
}

export async function sendOrderConfirmation(order: Order) {
  const itemList = order.items
    .map(
      (item) =>
        `<li>${item.quantity} x ${item.productName} - ${formatPriceMAD(item.lineTotal)}</li>`,
    )
    .join("");

  return sendEmail({
    recipient: order.customerEmail,
    emailType: "ORDER_CONFIRMED_CLIENT",
    subject: `Commande confirmee - ${order.id.slice(0, 8)}`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <h1>Votre commande est confirmee</h1>
        <p>Bonjour ${order.customerName},</p>
        <p>Votre commande en paiement a la livraison a ete confirmee.</p>
        <ul>${itemList}</ul>
        <p><strong>Total: ${formatPriceMAD(order.total)}</strong></p>
        <p>Adresse: ${order.address}, ${order.city}</p>
      </div>
    `,
    metadata: { orderId: order.id },
  });
}

export async function sendOrderCancellation(order: Order) {
  return sendEmail({
    recipient: order.customerEmail,
    emailType: "ORDER_CANCELLED_CLIENT",
    subject: `Commande annulee - ${order.id.slice(0, 8)}`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <h1>Votre commande est annulee</h1>
        <p>Bonjour ${escapeHtml(order.customerName)},</p>
        <p>Votre commande LuxeAccess a ete annulee. Notre equipe reste disponible pour toute question.</p>
        <p><strong>Total: ${formatPriceMAD(order.total)}</strong></p>
      </div>
    `,
    metadata: { orderId: order.id },
  });
}

export async function sendAdminTaskEmail({
  email,
  fullName,
  title,
  description,
  invited,
}: {
  email: string;
  fullName: string;
  title: string;
  description: string;
  invited: boolean;
}) {
  return sendEmail({
    recipient: email,
    emailType: invited ? "ADMIN_INVITATION" : "TASK_ASSIGNED_ADMIN",
    subject: invited
      ? `Invitation admin LuxeAccess - ${title}`
      : `Nouvelle tâche admin LuxeAccess - ${title}`,
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6;">
        <h1>${invited ? "Bienvenue dans l'équipe admin LuxeAccess" : "Nouvelle tâche admin"}</h1>
        <p>Bonjour ${escapeHtml(fullName || email)},</p>
        <p><strong>${escapeHtml(title)}</strong></p>
        <p>${escapeHtml(description).replace(/\n/g, "<br />")}</p>
        <p>Connectez-vous au dashboard LuxeAccess pour traiter cette demande.</p>
      </div>
    `,
    metadata: { title, invited },
  });
}
