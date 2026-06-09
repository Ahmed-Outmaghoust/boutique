"use client";

import Image from "next/image";
import { CreditCard, LockKeyhole, Truck } from "lucide-react";
import { useMemo, useState } from "react";

import { createOrderAction } from "@/app/actions";
import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { CustomerAddress, Product } from "@/lib/shop/types";
import { formatPriceMAD } from "@/lib/utils";

export function CheckoutForm({
  products,
  userEmail,
  userName,
  userPhone,
  userCity,
  addresses,
  error,
}: {
  products: Product[];
  userEmail: string;
  userName: string;
  userPhone: string;
  userCity: string;
  addresses: CustomerAddress[];
  error?: string;
}) {
  const { items, clear } = useCart();
  const defaultAddress = addresses.find((address) => address.isDefault) ?? addresses[0];
  const [selectedAddressId, setSelectedAddressId] = useState(defaultAddress?.id ?? "new");
  const [customerName, setCustomerName] = useState(defaultAddress?.fullName ?? userName);
  const [customerPhone, setCustomerPhone] = useState(defaultAddress?.phone ?? userPhone);
  const [city, setCity] = useState(defaultAddress?.city ?? userCity);
  const [address, setAddress] = useState(defaultAddress?.addressLine ?? "");
  const [deliveryNote, setDeliveryNote] = useState(defaultAddress?.deliveryNote ?? "");
  const lines = useMemo(
    () =>
      items
        .map((item) => {
          const product = products.find((candidate) => candidate.id === item.productId);
          if (!product) return null;
          return { product, quantity: item.quantity, total: item.quantity * product.price };
        })
        .filter((line): line is NonNullable<typeof line> => Boolean(line)),
    [items, products],
  );
  const subtotal = lines.reduce((sum, line) => sum + line.total, 0);
  const shipping = subtotal ? 350 : 0;
  const total = subtotal + shipping;

  function applyAddress(addressId: string) {
    setSelectedAddressId(addressId);
    const savedAddress = addresses.find((candidate) => candidate.id === addressId);
    if (!savedAddress) {
      setCustomerName(userName);
      setCustomerPhone(userPhone);
      setCity(userCity);
      setAddress("");
      setDeliveryNote("");
      return;
    }

    setCustomerName(savedAddress.fullName);
    setCustomerPhone(savedAddress.phone);
    setCity(savedAddress.city);
    setAddress(savedAddress.addressLine);
    setDeliveryNote(savedAddress.deliveryNote);
  }

  return (
    <form
      action={createOrderAction}
      onSubmit={() => window.setTimeout(clear, 1000)}
      className="grid gap-8 lg:grid-cols-[1fr_360px]"
    >
      <input type="hidden" name="cart" value={JSON.stringify(items)} />
      <div className="space-y-5">
        {error ? <p className="rounded-md bg-danger/10 p-3 text-sm text-danger">{error}</p> : null}
        <section className="surface p-6">
          <h2 className="mb-4 font-display text-2xl font-bold">Informations de contact</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="customerEmail">Adresse e-mail</Label>
              <Input id="customerEmail" name="customerEmail" type="email" defaultValue={userEmail} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="customerPhone">Téléphone</Label>
              <Input
                id="customerPhone"
                name="customerPhone"
                value={customerPhone}
                onChange={(event) => setCustomerPhone(event.target.value)}
                required
              />
            </div>
          </div>
        </section>

        <section className="surface p-6">
          <h2 className="mb-4 font-display text-2xl font-bold">Adresse de livraison</h2>
          {addresses.length ? (
            <div className="mb-5 grid gap-2">
              <Label htmlFor="savedAddress">Adresse enregistrée</Label>
              <select
                id="savedAddress"
                value={selectedAddressId}
                onChange={(event) => applyAddress(event.target.value)}
                className="h-10 rounded-md border border-border bg-muted px-3 text-sm outline-none transition focus:border-accent focus:bg-card focus:ring-2 focus:ring-accent/15"
              >
                {addresses.map((savedAddress) => (
                  <option key={savedAddress.id} value={savedAddress.id}>
                    {savedAddress.fullName} - {savedAddress.city}
                    {savedAddress.isDefault ? " (par défaut)" : ""}
                  </option>
                ))}
                <option value="new">Utiliser une nouvelle adresse</option>
              </select>
            </div>
          ) : null}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="customerName">Prénom / Nom</Label>
              <Input
                id="customerName"
                name="customerName"
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="city">Ville</Label>
              <Input
                id="city"
                name="city"
                value={city}
                onChange={(event) => setCity(event.target.value)}
                required
              />
            </div>
            <div className="grid gap-2 md:col-span-2">
              <Label htmlFor="address">Adresse complète</Label>
              <Textarea
                id="address"
                name="address"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                required
              />
            </div>
            <div className="grid gap-2 md:col-span-2">
              <Label htmlFor="deliveryNote">Note de livraison</Label>
              <Textarea
                id="deliveryNote"
                name="deliveryNote"
                value={deliveryNote}
                onChange={(event) => setDeliveryNote(event.target.value)}
              />
            </div>
            {userEmail ? (
              <div className="flex flex-wrap gap-5 text-sm md:col-span-2">
                <label className="flex items-center gap-2 font-bold text-primary">
                  <input name="saveAddress" type="checkbox" defaultChecked={selectedAddressId === "new"} />
                  Sauvegarder cette adresse
                </label>
                <label className="flex items-center gap-2 font-bold text-primary">
                  <input name="makeDefaultAddress" type="checkbox" defaultChecked={!addresses.length} />
                  Adresse par défaut
                </label>
              </div>
            ) : null}
          </div>
        </section>

        <section className="surface p-6">
          <h2 className="mb-4 font-display text-2xl font-bold">Méthode de livraison</h2>
          <label className="flex items-center justify-between rounded-md border border-accent bg-accent-soft/50 p-4">
            <span className="flex items-center gap-3">
              <input type="radio" defaultChecked />
              <span>
                <span className="block font-bold">Livraison Standard</span>
                <span className="text-xs text-slate-500">2-4 jours ouvrables</span>
              </span>
            </span>
            <span className="font-bold">{formatPriceMAD(shipping)}</span>
          </label>
        </section>

        <section className="surface p-6">
          <h2 className="mb-4 font-display text-2xl font-bold">Paiement</h2>
          <div className="space-y-3">
            {["Paiement à la livraison (COD)", "Virement bancaire", "Carte bancaire"].map((item, index) => (
              <label key={item} className="flex items-center justify-between rounded-md border border-border p-4">
                <span className="flex items-center gap-3">
                  <input type="radio" defaultChecked={index === 0} />
                  {item}
                </span>
                {index === 0 ? <Truck className="h-4 w-4 text-accent" aria-hidden /> : <CreditCard className="h-4 w-4 text-slate-400" aria-hidden />}
              </label>
            ))}
          </div>
        </section>
      </div>

      <aside className="surface h-fit p-6">
        <div className="mb-4 flex items-center justify-between text-xs text-slate-500">
          <span>Panier</span>
          <span>{items.length} article(s)</span>
        </div>
        <h2 className="mb-5 font-display text-2xl font-bold">Résumé de la commande</h2>
        <div className="space-y-4">
          {lines.map((line) => (
            <div key={line.product.id} className="flex gap-3">
              <div className="relative h-14 w-14 overflow-hidden rounded bg-muted">
                <Image src={line.product.imageUrl} alt={line.product.name} fill sizes="56px" className="object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{line.product.name}</p>
                <p className="text-xs text-slate-500">Qté: {line.quantity}</p>
              </div>
              <p className="text-sm font-bold">{formatPriceMAD(line.total)}</p>
            </div>
          ))}
        </div>
        <div className="mt-5 space-y-3 border-t border-border pt-5 text-sm">
          <div className="flex justify-between"><span>Sous-total</span><span>{formatPriceMAD(subtotal)}</span></div>
          <div className="flex justify-between"><span>Livraison</span><span>{formatPriceMAD(shipping)}</span></div>
          <div className="flex justify-between"><span>Taxes</span><span>Incluses</span></div>
          <div className="flex justify-between border-t border-border pt-4 text-lg font-bold"><span>Total</span><span>{formatPriceMAD(total)}</span></div>
        </div>
        <Button type="submit" className="mt-6 w-full" disabled={!lines.length}>
          Confirmer la commande
        </Button>
        <p className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-500">
          <LockKeyhole className="h-4 w-4" aria-hidden />
          Transaction sécurisée
        </p>
      </aside>
    </form>
  );
}
