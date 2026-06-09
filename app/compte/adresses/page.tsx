import { Home, MapPin, Pencil, Plus, Star, Trash2 } from "lucide-react";

import {
  deleteCustomerAddressAction,
  saveCustomerAddressAction,
  setDefaultCustomerAddressAction,
} from "@/app/actions";
import { AccountShell } from "@/components/account-shell";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { requireUser } from "@/lib/shop/auth";
import { getCurrentCustomerAddresses, getCurrentCustomerProfile } from "@/lib/shop/data";

type AddressesPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const successMessages: Record<string, string> = {
  saved: "Adresse enregistrée.",
  deleted: "Adresse supprimée.",
  default: "Adresse par défaut mise à jour.",
};

export default async function AccountAddressesPage({ searchParams }: AddressesPageProps) {
  await requireUser();
  const [params, addresses, profile] = await Promise.all([
    searchParams,
    getCurrentCustomerAddresses(),
    getCurrentCustomerProfile(),
  ]);
  const success = typeof params.success === "string" ? params.success : undefined;
  const error = typeof params.error === "string" ? params.error : undefined;

  return (
    <main>
      <SiteHeader />
      <AccountShell active="addresses">
        <div className="mb-5">
          <h2 className="font-display text-3xl font-bold">Mes adresses</h2>
          <p className="mt-1 text-sm text-slate-500">
            Enregistrez vos adresses de livraison pour accélérer vos prochains checkouts.
          </p>
        </div>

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
              <h3 className="flex items-center gap-2 font-display text-2xl font-bold">
                <Plus className="h-5 w-5 text-accent" aria-hidden />
                Ajouter une adresse
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Utilisée ensuite dans le paiement sécurisé et le suivi de livraison.
              </p>
            </div>
          </div>

          <AddressForm
            fullName={profile?.fullName ?? ""}
            phone={profile?.phone ?? ""}
            city={profile?.city ?? ""}
            defaultChecked={!addresses.length}
            submitLabel="Enregistrer l'adresse"
          />
        </section>

        <section className="mt-6 grid gap-4">
          {addresses.length ? (
            addresses.map((address) => (
              <article key={address.id} className="surface p-5">
                <div className="grid gap-5 lg:grid-cols-[1fr_auto]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-2xl font-bold">
                        {address.fullName}
                      </h3>
                      {address.isDefault ? (
                        <span className="status-pill bg-accent-soft text-accent">
                          Par défaut
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-4 grid gap-2 text-sm text-slate-600">
                      <p className="flex gap-2">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                        <span>
                          <strong className="text-primary">{address.city}</strong>
                          <br />
                          {address.addressLine}
                        </span>
                      </p>
                      <p className="flex gap-2">
                        <Home className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                        <span>{address.phone}</span>
                      </p>
                      {address.deliveryNote ? (
                        <p className="rounded-md bg-muted p-3 text-xs leading-5">
                          {address.deliveryNote}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-start gap-2 lg:justify-end">
                    {!address.isDefault ? (
                      <form action={setDefaultCustomerAddressAction}>
                        <input type="hidden" name="addressId" value={address.id} />
                        <Button type="submit" variant="outline" size="sm">
                          <Star className="h-3.5 w-3.5" aria-hidden />
                          Défaut
                        </Button>
                      </form>
                    ) : null}
                    <form action={deleteCustomerAddressAction}>
                      <input type="hidden" name="addressId" value={address.id} />
                      <Button type="submit" variant="danger" size="sm">
                        <Trash2 className="h-3.5 w-3.5" aria-hidden />
                        Supprimer
                      </Button>
                    </form>
                  </div>
                </div>

                <details className="mt-5 border-t border-border pt-4">
                  <summary className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-accent">
                    <Pencil className="h-3.5 w-3.5" aria-hidden />
                    Modifier cette adresse
                  </summary>
                  <div className="mt-4 rounded-md bg-muted p-4">
                    <AddressForm
                      addressId={address.id}
                      fullName={address.fullName}
                      phone={address.phone}
                      city={address.city}
                      addressLine={address.addressLine}
                      deliveryNote={address.deliveryNote}
                      defaultChecked={address.isDefault}
                      submitLabel="Mettre à jour"
                    />
                  </div>
                </details>
              </article>
            ))
          ) : (
            <div className="surface p-8 text-center">
              <h3 className="font-display text-3xl font-bold">Aucune adresse enregistrée</h3>
              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
                Ajoutez votre adresse principale pour la retrouver automatiquement au moment du paiement.
              </p>
            </div>
          )}
        </section>
      </AccountShell>
    </main>
  );
}

function AddressForm({
  addressId,
  fullName,
  phone,
  city,
  addressLine = "",
  deliveryNote = "",
  defaultChecked,
  submitLabel,
}: {
  addressId?: string;
  fullName: string;
  phone: string;
  city: string;
  addressLine?: string;
  deliveryNote?: string;
  defaultChecked: boolean;
  submitLabel: string;
}) {
  return (
    <form action={saveCustomerAddressAction} className="grid gap-4 md:grid-cols-2">
      {addressId ? <input type="hidden" name="addressId" value={addressId} /> : null}
      <div className="grid gap-2">
        <Label htmlFor={`fullName-${addressId ?? "new"}`}>Nom complet</Label>
        <Input
          id={`fullName-${addressId ?? "new"}`}
          name="fullName"
          defaultValue={fullName}
          required
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`phone-${addressId ?? "new"}`}>Téléphone</Label>
        <Input
          id={`phone-${addressId ?? "new"}`}
          name="phone"
          defaultValue={phone}
          placeholder="06 12 34 56 78"
          required
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`city-${addressId ?? "new"}`}>Ville</Label>
        <Input
          id={`city-${addressId ?? "new"}`}
          name="city"
          defaultValue={city}
          required
        />
      </div>
      <label className="flex items-center gap-2 self-end text-sm font-bold text-primary">
        <input name="isDefault" type="checkbox" defaultChecked={defaultChecked} />
        Définir comme adresse par défaut
      </label>
      <div className="grid gap-2 md:col-span-2">
        <Label htmlFor={`addressLine-${addressId ?? "new"}`}>Adresse complète</Label>
        <Textarea
          id={`addressLine-${addressId ?? "new"}`}
          name="addressLine"
          defaultValue={addressLine}
          required
        />
      </div>
      <div className="grid gap-2 md:col-span-2">
        <Label htmlFor={`deliveryNote-${addressId ?? "new"}`}>Note de livraison</Label>
        <Textarea
          id={`deliveryNote-${addressId ?? "new"}`}
          name="deliveryNote"
          defaultValue={deliveryNote}
          placeholder="Ex: appeler avant arrivée, étage, point de repère..."
        />
      </div>
      <Button type="submit" className="w-fit">
        {submitLabel}
      </Button>
    </form>
  );
}
