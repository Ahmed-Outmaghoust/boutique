import type { SupabaseClient } from "@supabase/supabase-js";

export type AuditAction =
  | "ADMIN_ADDED"
  | "ADMIN_REMOVED"
  | "ORDER_CONFIRMED"
  | "ORDER_CANCELLED"
  | "ORDER_STATUS_CHANGED"
  | "PRODUCT_CREATED"
  | "PRODUCT_UPDATED"
  | "PRODUCT_DELETED"
  | "STOCK_ADJUSTED"
  | "TASK_ASSIGNED";

export async function logAdminAudit(
  admin: SupabaseClient,
  input: {
    actorUserId?: string | null;
    action: AuditAction;
    targetUserId?: string | null;
    targetType?: string | null;
    targetId?: string | null;
    metadata?: Record<string, unknown>;
  },
) {
  await admin.from("admin_audit_logs").insert({
    actor_user_id: input.actorUserId ?? null,
    action: input.action,
    target_user_id: input.targetUserId ?? null,
    target_type: input.targetType ?? null,
    target_id: input.targetId ?? null,
    metadata: input.metadata ?? {},
  });
}
