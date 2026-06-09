import { Bell, LockKeyhole, Pencil } from "lucide-react";

import {
  updateCommunicationPreferencesAction,
  updatePasswordAction,
  updateProfileAction,
} from "@/app/actions";
import { AccountShell } from "@/components/account-shell";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requireUser } from "@/lib/shop/auth";
import { getCurrentCustomerProfile } from "@/lib/shop/data";

type AccountPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const successMessages: Record<string, string> = {
  profile: "Vos informations personnelles ont été mises à jour.",
  preferences: "Vos préférences de communication ont été enregistrées.",
  password: "Votre mot de passe a été modifié.",
};

function formatBirthDate(value: string) {
  if (!value) return "Non renseignée";
  return new Date(value).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

export default async function AccountPage({ searchParams }: AccountPageProps) {
  await requireUser();
  const [params, profile] = await Promise.all([
    searchParams,
    getCurrentCustomerProfile(),
  ]);
  const success = typeof params.success === "string" ? params.success : undefined;
  const error = typeof params.error === "string" ? params.error : undefined;

  return (
    <main>
      <SiteHeader />
      <AccountShell active="profile">
        {success && successMessages[success] ? (
          <p className="mb-5 rounded-md bg-success/10 p-3 text-sm text-success">
            {successMessages[success]}
          </p>
        ) : null}
        {error ? (
          <p className="mb-5 rounded-md bg-danger/10 p-3 text-sm text-danger">
            {error}
          </p>
        ) : null}

        <section className="surface p-6">
          <div className="mb-5 flex items-start justify-between gap-4 border-b border-border pb-5">
            <div>
              <h2 className="font-display text-2xl font-bold">
                Informations Personnelles
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Gérez vos détails de contact et préférences.
              </p>
            </div>
            <details className="group relative">
              <summary className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-[11px] font-bold text-primary hover:border-primary">
                <Pencil className="h-3.5 w-3.5" aria-hidden />
                Éditer
              </summary>
              <form
                action={updateProfileAction}
                className="absolute right-0 top-11 z-20 grid w-[min(86vw,440px)] gap-3 rounded-md border border-border bg-card p-4 shadow-[0_22px_55px_rgba(15,23,42,0.16)]"
              >
                <div className="grid gap-2">
                  <Label htmlFor="fullName">Nom complet</Label>
                  <Input id="fullName" name="fullName" defaultValue={profile?.fullName} required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="phone">Numéro de téléphone</Label>
                  <Input id="phone" name="phone" defaultValue={profile?.phone} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="city">Ville</Label>
                  <Input id="city" name="city" defaultValue={profile?.city} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="birthDate">Date de naissance</Label>
                  <Input id="birthDate" name="birthDate" type="date" defaultValue={profile?.birthDate} />
                </div>
                <Button type="submit">Enregistrer</Button>
              </form>
            </details>
          </div>

          <div className="grid gap-5 text-sm md:grid-cols-2">
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-500">Nom complet</p>
              <p className="mt-1 font-bold">{profile?.fullName}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-500">Adresse e-mail</p>
              <p className="mt-1 font-bold">{profile?.email}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-500">Numéro de téléphone</p>
              <p className="mt-1 font-bold">{profile?.phone || "Non renseigné"}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-500">Date de naissance</p>
              <p className="mt-1 font-bold">{formatBirthDate(profile?.birthDate ?? "")}</p>
            </div>
          </div>
        </section>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <form action={updateCommunicationPreferencesAction} className="surface p-6">
            <h3 className="mb-2 flex items-center gap-2 font-bold">
              <Bell className="h-4 w-4 text-accent" aria-hidden />
              Préférences de Communication
            </h3>
            <p className="mb-5 text-xs leading-5 text-slate-500">
              Restez informé de nos collections exclusives et événements privés.
            </p>
            <div className="space-y-5 text-sm">
              <label className="flex items-center justify-between gap-4">
                Newsletter LuxeAccess
                <input name="newsletterOptIn" type="checkbox" defaultChecked={profile?.newsletterOptIn} />
              </label>
              <label className="flex items-center justify-between gap-4">
                Invitations Événements
                <input name="eventsOptIn" type="checkbox" defaultChecked={profile?.eventsOptIn} />
              </label>
            </div>
            <Button type="submit" variant="outline" size="sm" className="mt-5">
              Enregistrer
            </Button>
          </form>

          <section className="surface p-6">
            <h3 className="mb-2 flex items-center gap-2 font-bold">
              <LockKeyhole className="h-4 w-4 text-accent" aria-hidden />
              Sécurité
            </h3>
            <p className="text-xs leading-5 text-slate-500">
              Gérez votre mot de passe et sécurisez votre compte.
            </p>
            <details className="mt-5">
              <summary className="cursor-pointer text-xs font-bold text-accent">
                Modifier
              </summary>
              <form action={updatePasswordAction} className="mt-4 grid gap-3">
                <div className="grid gap-2">
                  <Label htmlFor="password">Nouveau mot de passe</Label>
                  <Input id="password" name="password" type="password" minLength={6} required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="passwordConfirmation">Confirmation</Label>
                  <Input id="passwordConfirmation" name="passwordConfirmation" type="password" minLength={6} required />
                </div>
                <Button type="submit" size="sm">Mettre à jour</Button>
              </form>
            </details>
          </section>
        </div>
      </AccountShell>
    </main>
  );
}
