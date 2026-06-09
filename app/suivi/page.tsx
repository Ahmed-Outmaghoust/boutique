import { SiteHeader } from "@/components/site-header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function TrackingPage() {
  return (
    <main>
      <SiteHeader />
      <section className="container-page flex min-h-[calc(100svh-5rem)] items-center py-10">
        <form className="surface mx-auto w-full max-w-xl p-7 sm:p-10" action="/commande">
          <p className="eyebrow">Suivi</p>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-[-0.04em] text-primary sm:text-5xl">
            Suivre ma commande
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Utilisez le lien reçu après le checkout ou collez votre token de suivi.
          </p>
          <Input name="token" placeholder="Token de suivi" className="mt-5" />
          <Button className="mt-3 w-full">Vérifier</Button>
        </form>
      </section>
    </main>
  );
}
