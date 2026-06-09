import Link from "next/link";
import { CheckCircle2, XCircle } from "lucide-react";

import { cancelOrderAction, confirmOrderAction } from "@/app/actions";
import { AdminShell } from "@/components/admin-shell";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { requireAdmin } from "@/lib/shop/auth";
import { getAdminOrders } from "@/lib/shop/data";
import { formatPriceMAD } from "@/lib/utils";

type AdminOrdersProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminOrdersPage({ searchParams }: AdminOrdersProps) {
  await requireAdmin();
  const params = await searchParams;
  const status = typeof params.status === "string" ? params.status : "all";
  const error = typeof params.error === "string" ? params.error : undefined;
  const success = typeof params.success === "string" ? params.success : undefined;
  const orders = await getAdminOrders(status);

  return (
    <AdminShell active="orders" title="Commandes">
      <div className="mb-6 flex flex-wrap gap-2">
        {["all", "pending", "confirmed", "cancelled"].map((item) => (
          <Button key={item} asChild variant={status === item ? "default" : "outline"} size="sm">
            <Link href={`/admin/commandes?status=${item}`}>{item}</Link>
          </Button>
        ))}
      </div>
      {success ? <p className="mb-5 rounded-md bg-success/10 p-3 text-sm text-success">Commande mise à jour.</p> : null}
      {error ? <p className="mb-5 rounded-md bg-danger/10 p-3 text-sm text-danger">{error}</p> : null}
      <div className="grid gap-5">
        {orders.map((order) => (
          <article key={order.id} className="dashboard-card">
            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto]">
              <div>
                <p className="text-xs text-slate-500">Commande #{order.id.slice(0, 8)}</p>
                <h2 className="font-display text-3xl font-bold">{order.customerName}</h2>
                <p className="mt-1 break-words text-sm text-slate-500">{order.customerEmail} · {order.customerPhone} · {order.city}</p>
              </div>
              <div className="md:text-right">
                <p className="text-2xl font-bold">{formatPriceMAD(order.total)}</p>
                <span className="status-pill mt-2 bg-accent-soft text-accent">{order.status}</span>
              </div>
            </div>
            <div className="mt-5 divide-y divide-border border-y border-border">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between py-2 text-sm">
                  <span>{item.quantity} x {item.productName}</span>
                  <span className="font-bold">{formatPriceMAD(item.lineTotal)}</span>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild variant="outline">
                <Link href={`/admin/commandes/${order.id}`}>Voir les détails</Link>
              </Button>
              {order.status === "pending" ? (
                <>
                  <form action={confirmOrderAction}>
                    <input type="hidden" name="orderId" value={order.id} />
                    <input type="hidden" name="publicToken" value={order.publicToken} />
                    <Button>
                      <CheckCircle2 className="h-4 w-4" aria-hidden />
                      Confirmer
                    </Button>
                  </form>
                  <form action={cancelOrderAction} className="grid gap-2 md:grid-cols-[220px_auto]">
                    <input type="hidden" name="orderId" value={order.id} />
                    <Textarea name="adminNote" placeholder="Raison annulation" className="min-h-10" />
                    <Button variant="danger">
                      <XCircle className="h-4 w-4" aria-hidden />
                      Annuler
                    </Button>
                  </form>
                </>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </AdminShell>
  );
}
