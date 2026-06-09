import Image from "next/image";
import Link from "next/link";

import { AccountShell } from "@/components/account-shell";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/shop/auth";
import { getCurrentUserOrders } from "@/lib/shop/data";
import { orderStatusBadgeClasses, orderStatusLabels } from "@/lib/shop/status";
import { formatPriceMAD } from "@/lib/utils";

function orderNumber(id: string) {
  return `#LA-${new Date().getFullYear()}-${id.slice(0, 3).toUpperCase()}`;
}

export default async function AccountOrdersPage() {
  await requireUser();
  const orders = await getCurrentUserOrders();

  return (
    <main>
      <SiteHeader />
      <AccountShell active="orders">
        <div className="mb-5">
          <h2 className="font-display text-3xl font-bold">
            Historique des commandes
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Consultez vos achats récents et suivez l’état de vos livraisons.
          </p>
        </div>

        {!orders.length ? (
          <section className="surface p-8 text-center">
            <h3 className="font-display text-3xl font-bold">Aucune commande</h3>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
              Vos commandes apparaîtront ici dès que vous finalisez un checkout.
            </p>
            <Button asChild className="mt-6">
              <Link href="/catalogue">Découvrir les collections</Link>
            </Button>
          </section>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const date = new Date(order.createdAt).toLocaleDateString("fr-FR", {
                day: "2-digit",
                month: "long",
                year: "numeric",
              });
              const visibleItems = order.items.slice(0, 3);

              return (
                <article key={order.id} className="surface p-5">
                  <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
                    <div>
                      <p className="text-[11px] font-bold uppercase text-slate-500">
                        Commande N°
                      </p>
                      <h3 className="font-display text-2xl font-bold">
                        {orderNumber(order.id)}
                      </h3>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] font-bold uppercase text-slate-500">Date</p>
                      <p className="text-xs text-slate-500">{date}</p>
                      <span className={`status-pill mt-2 ${orderStatusBadgeClasses[order.status]}`}>
                        {orderStatusLabels[order.status]}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
                    <div className="flex items-center gap-3">
                      {visibleItems.map((item) => (
                        <div key={item.id} className="relative h-16 w-16 overflow-hidden rounded bg-muted">
                          {item.productImage ? (
                            <Image
                              src={item.productImage}
                              alt={item.productName}
                              fill
                              sizes="64px"
                              className="object-cover"
                            />
                          ) : null}
                        </div>
                      ))}
                      <div>
                        <p className="font-bold">
                          {order.items[0]?.productName ?? "Commande LuxeAccess"}
                        </p>
                        <p className="text-xs text-slate-500">
                          Qté: {order.items.reduce((sum, item) => sum + item.quantity, 0)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] font-bold uppercase text-slate-500">
                        Total TTC
                      </p>
                      <p className="text-lg font-bold">{formatPriceMAD(order.total)}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex justify-end">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/commande/${order.publicToken}`}>
                        Voir les détails
                      </Link>
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </AccountShell>
    </main>
  );
}
