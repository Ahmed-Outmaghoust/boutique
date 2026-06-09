import Link from "next/link";

import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { getOrderByToken } from "@/lib/shop/data";
import { formatPriceMAD } from "@/lib/utils";

type OrderPageProps = {
  params: Promise<{ token: string }>;
};

export default async function OrderPage({ params }: OrderPageProps) {
  const { token } = await params;
  const order = await getOrderByToken(token);

  return (
    <main>
      <SiteHeader />
      <section className="container-page py-10 sm:py-14">
        {!order ? (
          <div className="surface max-w-xl p-8">
            <h1 className="font-display text-4xl font-semibold text-primary">Commande introuvable</h1>
            <Button asChild className="mt-4">
              <Link href="/catalogue">Retour catalogue</Link>
            </Button>
          </div>
        ) : (
          <div className="surface max-w-3xl p-8">
            <p className="eyebrow">Suivi commande</p>
            <h1 className="mt-4 font-display text-5xl font-semibold text-primary">
              Commande {order.status}
            </h1>
            <p className="mt-3 text-muted-foreground">
              Total {formatPriceMAD(order.total)} · {order.city}
            </p>
            <div className="mt-6 grid gap-3">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between gap-4 border-t border-border pt-3">
                  <span>{item.quantity} x {item.productName}</span>
                  <span className="font-bold">{formatPriceMAD(item.lineTotal)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
