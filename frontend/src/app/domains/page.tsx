import { Globe2, Lock, Plus, RefreshCcw } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { EmptyState, PageHeader, Pill } from "@/components/ui";
import { api } from "@/lib/api";

export default async function DomainsPage() {
  const state = await api
    .listDomains()
    .then((domains) => ({ domains, error: "" }))
    .catch((error: Error) => ({ domains: [], error: error.message }));

  return (
    <AppShell active="Domains">
      <PageHeader
        title="Domains"
        description="Map hostnames to services and let Caddy Docker Proxy handle routing and certificates"
        actions={
          <>
            <button
              className="flex h-10 cursor-not-allowed items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 opacity-60"
              disabled
              title="DNS checks are pending backend support"
            >
              <RefreshCcw size={16} />
              Check DNS
            </button>
            <Link href="/domains/new" className="flex h-10 items-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white hover:bg-slate-800">
              <Plus size={16} />
              Add domain
            </Link>
          </>
        }
      />

      <div className="grid gap-5 p-4 lg:grid-cols-[1fr_340px] lg:p-7">
        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-base font-semibold">Routes</h2>
            <p className="text-sm text-slate-500">These records become Caddy labels on app services.</p>
          </div>
          <div className="divide-y divide-slate-100">
            {state.error ? (
              <div className="p-5">
                <EmptyState icon={Globe2} title="Domains could not load" description={state.error} />
              </div>
            ) : state.domains.length ? state.domains.map((domain) => (
              <div key={domain.host} className="grid gap-4 px-5 py-4 md:grid-cols-[1fr_170px_150px_120px] md:items-center">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-md bg-sky-50 text-sky-700">
                    <Globe2 size={17} />
                  </div>
                  <div>
                    <p className="font-medium">{domain.host}</p>
                    <p className="text-sm text-slate-500">{domain.target}</p>
                  </div>
                </div>
                <p className="text-sm text-slate-600">{domain.app}</p>
                <Pill tone={domain.tls === "active" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}>
                  {domain.tls}
                </Pill>
                <p className="text-sm text-slate-500">{domain.updated}</p>
              </div>
            )) : (
              <div className="p-5">
                <EmptyState icon={Globe2} title="No domains" description="Add a domain after creating an application route." />
              </div>
            )}
          </div>
        </section>

        <aside className="space-y-5">
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-base font-semibold">Certificate state</h2>
            <div className="mt-4 space-y-3">
              {state.domains.map((domain) => (
                <div key={domain.host} className="flex items-start gap-3 rounded-md border border-slate-100 p-3">
                  <Lock size={17} className={domain.tls === "active" ? "mt-0.5 text-emerald-700" : "mt-0.5 text-amber-700"} />
                  <div>
                    <p className="text-sm font-medium">{domain.host}</p>
                    <p className="text-xs text-slate-500">{domain.certificate}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-base font-semibold">Label preview</h2>
            <pre className="mt-4 overflow-x-auto rounded-md bg-slate-950 p-4 text-xs leading-6 text-slate-100">
{`labels:
  caddy: app.example.com
  caddy.reverse_proxy: "{{upstreams 3000}}"`}
            </pre>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
