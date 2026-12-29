"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth/require-admin";
import type { AuditLog } from "@/types/database";

/**
 * Append an entry to the audit_log table. Fire-and-forget safe.
 *
 * Because this is exported from a "use server" module it is a callable Server
 * Action endpoint, so it must authenticate the administrator itself; otherwise
 * anyone could forge or spam audit entries through the service-role client.
 */
export async function logAction(
  action: string,
  resourceType: string,
  resourceId?: string,
  resourceTitle?: string,
  details?: Record<string, unknown>
): Promise<void> {
  const { admin } = await requireAdmin();
  try {
    const supabase = createAdminClient() as any;
    await supabase.from("audit_log").insert({
      actor_email: admin.email,
      action,
      resource_type: resourceType,
      resource_id: resourceId ?? null,
      resource_title: resourceTitle ?? null,
      details: details ?? null,
    });
  } catch {
    // Audit failures should never break the main operation
  }
}

/** Fetch recent audit log entries (admin only) */
export async function getAuditLog(limit = 100): Promise<AuditLog[]> {
  await requireAdmin();
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("audit_log")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return data ?? [];
}
