import { redirect } from "next/navigation";

type OrderRedirectProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function OrderRedirectPage({ searchParams }: OrderRedirectProps) {
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token.trim() : "";
  redirect(token ? `/commande/${token}` : "/suivi");
}
