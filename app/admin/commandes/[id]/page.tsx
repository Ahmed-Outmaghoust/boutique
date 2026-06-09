import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AdminShell } from "@/components/admin-shell";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/shop/auth";
import { getAdminOrders } from "@/lib/shop/data";
import { formatPriceMAD } from "@/lib/utils";

type AdminOrderDetailProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminOrderDetailPage({ params }: AdminOrderDetailProps) {
  await requireAdmin();
  const { id } = await params;
  const orders = await getAdminOrders();
  const order = orders.find((item) => item.id === id);
  if (!order) notFound();

  return (
    <AdminShell active="orders" title="Détail Commande">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">Retour aux commandes</p>
          <h1 className="page-title mt-1">Commande #{order.id.slice(0, 12)}</h1>
          <p className="mt-1 text-sm text-slate-500">
            Placée le {new Date(order.createdAt).toLocaleDateString("fr-FR")}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">{order.status}</Button>
          <Button asChild size="sm">
            <Link href="/admin/commandes">Facture</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
        <div className="space-y-5">
          <section className="dashboard-card">
            <h2 className="mb-5 font-display text-2xl font-bold">Articles ({order.items.length})</h2>
            <div className="space-y-4">
              {order.items.map((item) => (
                <div key={item.id} className="flex gap-4 border-b border-border pb-4 last:border-0 last:pb-0">
                  <div className="relative h-16 w-16 overflow-hidden rounded bg-muted">
                    {item.productImage ? <Image src={item.productImage} alt={item.productName} fill sizes="64px" className="object-cover" /> : null}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold">{item.productName}</p>
                    <p className="text-xs text-slate-500">Qté: {item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{formatPriceMAD(item.lineTotal)}</p>
                    <p className="text-xs text-slate-500">Qté x {item.quantity}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
          <section className="dashboard-card">
            <h2 className="mb-5 font-display text-2xl font-bold">Résumé du Paiement</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span>Sous-total</span><span>{formatPriceMAD(order.total)}</span></div>
              <div className="flex justify-between"><span>Livraison</span><span>350 MAD</span></div>
              <div className="flex justify-between border-t border-border pt-4 text-lg font-bold"><span>Total</span><span>{formatPriceMAD(order.total + 350)}</span></div>
            </div>
            <p className="mt-5 rounded-md bg-success/10 p-3 text-sm text-success">
              Payé par Carte Bancaire
            </p>
          </section>
        </div>
        <aside className="space-y-5">
          <section className="dashboard-card">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">Client</h2>
              <button className="text-xs font-bold">Modifier</button>
            </div>
            <div className="mt-4 text-sm">
              <p className="font-bold">{order.customerName}</p>
              <p className="mt-1 text-slate-500">{order.customerEmail}</p>
              <p className="mt-1 text-slate-500">{order.customerPhone}</p>
            </div>
          </section>
          <section className="dashboard-card">
            <h2 className="font-display text-xl font-bold">Livraison</h2>
            <div className="mt-4 text-sm text-slate-600">
              <p className="font-bold text-primary">Adresse de livraison</p>
              <p className="mt-1">{order.address}</p>
              <p>{order.city}, Maroc</p>
              <p className="mt-4 font-bold text-primary">Méthode d&apos;expédition</p>
              <p>Livraison Express Standard</p>
            </div>
          </section>
        </aside>
      </div>
    </AdminShell>
  );
}
