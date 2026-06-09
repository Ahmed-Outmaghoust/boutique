import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { AuthPanel } from "@/components/auth-panel";
import { luxeImages } from "@/lib/shop/luxe-assets";

type AuthPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AuthPage({ searchParams }: AuthPageProps) {
  const params = await searchParams;
  const message = typeof params.message === "string" ? params.message : undefined;

  return (
    <main className="grid min-h-svh bg-background lg:grid-cols-[minmax(360px,42vw)_1fr]">
      <section className="relative hidden overflow-hidden bg-primary lg:block">
        <div
          className="absolute inset-0 bg-cover bg-center transition duration-1000 hover:scale-105"
          style={{ backgroundImage: `url(${luxeImages.login})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/25 to-transparent" />
        <div className="absolute bottom-16 left-16 max-w-md text-primary-foreground">
          <h2 className="font-display text-4xl font-bold leading-tight">
            LuxeAccess
          </h2>
          <p className="mt-5 text-sm leading-7 text-primary-foreground/80">
            Connectez-vous à votre espace client pour suivre vos commandes,
            sauvegarder vos favoris et gérer votre collection privée.
          </p>
        </div>
      </section>

      <section className="relative flex min-h-svh items-center justify-center px-6 py-14">
        <Link href="/" className="absolute left-8 top-8 inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-secondary hover:text-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Retour
        </Link>
        <AuthPanel message={message} />
      </section>
    </main>
  );
}
