"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AuthPanel({ message }: { message?: string }) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(message ?? null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  return (
    <div className="grid w-full max-w-md gap-10">
      <div className="text-center">
        <h1 className="brand-logo text-3xl">
          LuxeAccess
        </h1>
        <p className="mt-3 text-sm text-slate-500">Accédez à votre espace privilégié.</p>
      </div>
      <div className="grid grid-cols-2 border-b border-secondary/10">
        <button
          type="button"
          className={`pb-4 text-[11px] font-bold uppercase tracking-[0.18em] transition ${mode === "login" ? "border-b-2 border-primary text-primary" : "text-slate-500 hover:text-primary"}`}
          onClick={() => setMode("login")}
        >
          Se connecter
        </button>
        <button
          type="button"
          className={`pb-4 text-[11px] font-bold uppercase tracking-[0.18em] transition ${mode === "signup" ? "border-b-2 border-primary text-primary" : "text-slate-500 hover:text-primary"}`}
          onClick={() => setMode("signup")}
        >
          Créer un compte
        </button>
      </div>
      <form
        className="grid gap-6"
        onSubmit={async (event) => {
          event.preventDefault();
          setLoading(true);
          setError(null);
          setNotice(null);
          const supabase = createClient();
          const result =
            mode === "login"
              ? await supabase.auth.signInWithPassword({ email, password })
              : await supabase.auth.signUp({
                  email,
                  password,
                  options: {
                    data: { full_name: fullName },
                    emailRedirectTo: `${window.location.origin}/auth`,
                  },
                });
          setLoading(false);
          if (result.error) {
            setError(result.error.message);
            return;
          }
          if (mode === "signup") {
            if (result.data.session) {
              router.push("/compte");
              router.refresh();
              return;
            }
            setNotice("Compte créé. Vérifiez votre email si la confirmation est active.");
          } else {
            router.push("/compte");
            router.refresh();
          }
        }}
      >
        {mode === "signup" ? (
          <div className="grid gap-2">
            <Label htmlFor="fullName">Nom complet</Label>
            <Input id="fullName" value={fullName} onChange={(event) => setFullName(event.target.value)} />
          </div>
        ) : null}
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">Mot de passe</Label>
          <Input id="password" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} />
        </div>
        {notice ? <p className="border border-accent/25 bg-accent/5 p-3 text-sm text-secondary">{notice}</p> : null}
        {error ? <p className="border border-danger/25 bg-danger/5 p-3 text-sm text-danger">{error}</p> : null}
        {mode === "login" ? (
          <button type="button" className="-mt-2 justify-self-end text-[10px] uppercase tracking-[0.18em] text-secondary">
            Mot de passe oublié ?
          </button>
        ) : null}
        <Button type="submit" disabled={loading} className="mt-5 h-11 w-full rounded-none">
          {loading ? "Traitement..." : mode === "login" ? "Se connecter" : "Créer le compte"}
        </Button>
        <p className="text-center text-xs text-slate-500">
          {mode === "login"
            ? "Nouveau sur LuxeAccess ? Créez un compte avec votre nom, email et mot de passe."
            : "Votre compte sera créé avec votre nom, email et mot de passe."}
        </p>
      </form>
    </div>
  );
}
