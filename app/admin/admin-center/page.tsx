import { MailPlus, ShieldCheck, Trash2 } from "lucide-react";

import {
  assignAdminTaskAction,
  inviteAdminAction,
  removeAdminAction,
} from "@/app/actions";
import { AdminShell } from "@/components/admin-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { requireChiefAdmin } from "@/lib/shop/auth";
import { getAdminProfiles, getAdminTasks } from "@/lib/shop/data";

type AdminCenterProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const successMessages: Record<string, string> = {
  invited: "Admin ajouté et email envoyé si Resend est configuré.",
  task: "Tâche envoyée à l'admin.",
  removed: "Accès admin retiré.",
};

export default async function AdminCenterPage({ searchParams }: AdminCenterProps) {
  await requireChiefAdmin();
  const [params, admins, tasks] = await Promise.all([
    searchParams,
    getAdminProfiles(),
    getAdminTasks(),
  ]);
  const error = typeof params.error === "string" ? params.error : undefined;
  const success = typeof params.success === "string" ? params.success : undefined;

  return (
    <AdminShell active="admin-center" title="Admin Center">
      <div className="mb-7">
        <p className="text-sm text-slate-500">
          Gérez les admins, envoyez leurs missions par email et gardez le chef admin protégé.
        </p>
        <h1 className="page-title mt-1">Centre des administrateurs</h1>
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

      <div className="grid gap-6 lg:grid-cols-[390px_1fr]">
        <form action={inviteAdminAction} className="dashboard-card grid gap-4">
          <div>
            <p className="eyebrow">Chef admin uniquement</p>
            <h2 className="mt-2 font-display text-2xl font-bold">Ajouter un admin</h2>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="fullName">Nom complet</Label>
            <Input id="fullName" name="fullName" placeholder="Nom de l'admin" required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" placeholder="admin@exemple.com" required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="taskTitle">Mission initiale</Label>
            <Input id="taskTitle" name="taskTitle" placeholder="Ex: Gérer les nouvelles commandes" required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="taskDescription">Détails de la mission</Label>
            <Textarea
              id="taskDescription"
              name="taskDescription"
              placeholder="Expliquez précisément ce que cet admin doit faire."
              required
            />
          </div>
          <Button type="submit">
            <MailPlus className="h-4 w-4" aria-hidden />
            Ajouter et envoyer
          </Button>
        </form>

        <section className="dashboard-card">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold">Admins actifs</h2>
              <p className="mt-1 text-sm text-slate-500">
                Le chef admin ne peut pas être supprimé.
              </p>
            </div>
            <span className="status-pill bg-accent-soft text-accent">
              {admins.length} admin{admins.length > 1 ? "s" : ""}
            </span>
          </div>

          <div className="grid gap-4">
            {admins.map((admin) => (
              <article key={admin.id} className="rounded-md border border-border bg-muted/40 p-4">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-xl font-bold">{admin.fullName}</h3>
                      {admin.isChief ? (
                        <span className="status-pill bg-primary text-white">
                          Chef admin
                        </span>
                      ) : (
                        <span className="status-pill bg-card text-slate-600">
                          Admin
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-slate-500">{admin.email}</p>
                  </div>
                  <form action={removeAdminAction}>
                    <input type="hidden" name="adminId" value={admin.id} />
                    <input type="hidden" name="email" value={admin.email} />
                    <Button
                      type="submit"
                      variant="danger"
                      size="sm"
                      disabled={admin.isChief}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden />
                      Supprimer admin
                    </Button>
                  </form>
                </div>

                {!admin.isChief ? (
                  <form action={assignAdminTaskAction} className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr_auto]">
                    <input type="hidden" name="adminId" value={admin.id} />
                    <input type="hidden" name="email" value={admin.email} />
                    <input type="hidden" name="fullName" value={admin.fullName} />
                    <Input name="taskTitle" placeholder="Titre de tâche" required />
                    <Input name="taskDescription" placeholder="Mission à envoyer par email" required />
                    <Button type="submit" size="sm">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                      Envoyer
                    </Button>
                  </form>
                ) : null}
              </article>
            ))}
          </div>
        </section>
      </div>

      <section className="dashboard-card mt-7">
        <h2 className="font-display text-2xl font-bold">Dernières missions envoyées</h2>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-[11px] uppercase text-slate-500">
              <tr className="border-b border-border">
                <th className="py-3">Admin</th>
                <th>Tâche</th>
                <th>Email</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task.id} className="border-b border-border last:border-0">
                  <td className="py-3 font-bold">{task.adminEmail}</td>
                  <td>
                    <p className="font-bold">{task.title}</p>
                    <p className="max-w-xl truncate text-xs text-slate-500">
                      {task.description}
                    </p>
                  </td>
                  <td>
                    <span className="status-pill bg-muted text-slate-600">
                      {task.status}
                    </span>
                  </td>
                  <td>{new Date(task.createdAt).toLocaleDateString("fr-FR")}</td>
                </tr>
              ))}
              {!tasks.length ? (
                <tr>
                  <td className="py-6 text-sm text-slate-500" colSpan={4}>
                    Aucune mission envoyée pour le moment.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </AdminShell>
  );
}
