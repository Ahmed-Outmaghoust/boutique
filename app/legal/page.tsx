import { SiteHeader } from "@/components/site-header";

export default function LegalPage() {
  return (
    <main>
      <SiteHeader />
      <section className="container-page py-16 sm:py-24">
        <p className="eyebrow">Legal</p>
        <h1 className="page-title mt-3">
          Conditions générales.
        </h1>
        <div className="mt-12 max-w-3xl space-y-8 text-sm leading-7 text-muted-foreground">
          <p>
            LuxeAccess présente une boutique de sélection d&apos;accessoires. Les
            commandes sont confirmees par l&apos;administration avant expedition et
            restent soumises a la disponibilite du stock.
          </p>
          <p>
            Les prix sont affiches en MAD. Le paiement se fait a la livraison,
            sauf indication contraire communiquee directement au client.
          </p>
          <p>
            Les donnees client sont utilisees uniquement pour le traitement de
            la commande, le suivi et la communication liee a la livraison.
          </p>
        </div>
      </section>
    </main>
  );
}
