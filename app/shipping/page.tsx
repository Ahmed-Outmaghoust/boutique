import { SiteHeader } from "@/components/site-header";

const rows = [
  ["Delivery", "Livraison securisee au Maroc avec confirmation admin avant expedition."],
  ["Payment", "Paiement a la livraison. Aucun paiement en ligne n'est requis pour finaliser la commande."],
  ["Returns", "Retour accepte sous 14 jours si la piece est intacte, non portee et dans son packaging d'origine."],
];

export default function ShippingPage() {
  return (
    <main>
      <SiteHeader />
      <section className="container-page py-16 sm:py-24">
        <p className="eyebrow">Shipping</p>
        <h1 className="page-title mt-3">
          Livraison & Retours.
        </h1>
        <div className="mt-14 max-w-3xl divide-y divide-border border-y border-border">
          {rows.map(([label, value]) => (
            <div key={label} className="grid gap-4 py-7 sm:grid-cols-[180px_1fr]">
              <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">{label}</h2>
              <p className="text-sm leading-7 text-muted-foreground">{value}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
