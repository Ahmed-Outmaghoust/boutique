import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/utils";

export async function getCurrentUser() {
  if (!hasSupabaseEnv) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) await bootstrapProfile(user);
  return user;
}

export async function getCurrentProfile() {
  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return data;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth?message=Connexion requise");

  const profile = await getCurrentProfile();
  return { user, profile };
}

export async function requireAdmin() {
  const { user, profile } = await requireUser();
  if (profile?.role !== "admin") redirect("/auth?message=Acces admin reserve");

  return { user, profile };
}

export async function requireChiefAdmin() {
  const context = await requireAdmin();
  const chiefEmail = process.env.INITIAL_ADMIN_EMAIL?.toLowerCase();
  const userEmail = context.user.email?.toLowerCase();

  if (!chiefEmail || userEmail !== chiefEmail) {
    redirect("/admin?message=Acces chef admin requis");
  }

  return context;
}

export function isChiefAdminEmail(email?: string | null) {
  const chiefEmail = process.env.INITIAL_ADMIN_EMAIL?.toLowerCase();
  return Boolean(chiefEmail && email?.toLowerCase() === chiefEmail);
}

async function bootstrapProfile(user: User) {
  const admin = createAdminClient();
  if (!admin) return;

  const email = user.email?.toLowerCase() ?? "";
  const initialAdminEmail = process.env.INITIAL_ADMIN_EMAIL?.toLowerCase();
  const shouldBeAdmin = Boolean(initialAdminEmail && email === initialAdminEmail);
  const { data: existingProfile } = await admin
    .from("profiles")
    .select("role,full_name")
    .eq("id", user.id)
    .maybeSingle();
  const role = existingProfile?.role === "admin" || shouldBeAdmin ? "admin" : "customer";
  const metadataName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : null;

  await admin.from("profiles").upsert(
    {
      id: user.id,
      email: user.email,
      full_name: existingProfile?.full_name ?? metadataName,
      role,
    },
    { onConflict: "id" },
  );
}
