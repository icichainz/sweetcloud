import { EyeOff, KeyRound, Plus, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { EmptyState, PageHeader, Pill } from "@/components/ui";
import { api } from "@/lib/api";

export default async function SecretsPage() {
  const state = await api
    .listSecrets()
    .then((secrets) => ({ secrets, error: "" }))
    .catch((error: Error) => ({ secrets: [], error: error.message }));

  return (
    <AppShell active="Secrets">
      <PageHeader
        title="Secrets"
        description="Store environment values and registry credentials before writing app .env files"
        actions={
          <Link href="/secrets/new" className="flex h-10 items-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white hover:bg-slate-800">
            <Plus size={16} />
            Add secret
          </Link>
        }
      />

      <div className="grid gap-5 p-4 lg:grid-cols-[1fr_340px] lg:p-7">
        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-base font-semibold">Environment secrets</h2>
            <p className="text-sm text-slate-500">Values are masked in the UI and injected into compose project env files.</p>
          </div>
          <div className="divide-y divide-slate-100">
            {state.error ? (
              <div className="p-5">
                <EmptyState icon={KeyRound} title="Secrets could not load" description={state.error} />
              </div>
            ) : state.secrets.length ? state.secrets.map((secret) => (
              <div key={secret.key} className="grid gap-4 px-5 py-4 md:grid-cols-[1fr_180px_120px_110px] md:items-center">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-md bg-violet-50 text-violet-700">
                    <KeyRound size={17} />
                  </div>
                  <div>
                    <p className="font-mono text-sm font-medium">{secret.key}</p>
                    <p className="text-xs text-slate-500">••••••••••••••••</p>
                  </div>
                </div>
                <p className="text-sm text-slate-600">{secret.scope}</p>
                <Pill tone={secret.status === "synced" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-700"}>
                  {secret.status}
                </Pill>
                <p className="text-sm text-slate-500">{secret.updated}</p>
              </div>
            )) : (
              <div className="p-5">
                <EmptyState icon={KeyRound} title="No secrets" description="Add a secret when the backend write endpoint is available." />
              </div>
            )}
          </div>
        </section>

        <aside className="space-y-5">
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-md bg-emerald-50 text-emerald-700">
                <ShieldCheck size={17} />
              </div>
              <div>
                <h2 className="text-base font-semibold">Storage policy</h2>
                <p className="text-sm text-slate-500">Encrypt at rest before the backend ships.</p>
              </div>
            </div>
            <div className="mt-5 space-y-3 text-sm text-slate-600">
              <p>Write secrets to app-scoped `.env` files only during deploy.</p>
              <p>Keep registry tokens separate from application runtime secrets.</p>
            </div>
          </section>
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <EyeOff size={17} className="text-slate-500" />
              <p className="text-sm font-medium">Secret reveal requires explicit admin action.</p>
            </div>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
