import { notFound } from "next/navigation";
import { Globe2, Plus } from "lucide-react";
import Link from "next/link";
import { AppTabs } from "@/components/app-tabs";
import { AppShell } from "@/components/app-shell";
import { EmptyState, PageHeader, Pill } from "@/components/ui";
import { ApiError, api } from "@/lib/api";

export default async function AppDomainsPage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const state = await api
    .getApplication(decodeURIComponent(name))
    .then(async (app) => ({ app, rows: (await api.listDomains(app.project)).filter((domain) => domain.app === app.name), error: "" }))
    .catch((error: Error) => {
      if (error instanceof ApiError && error.status === 404) notFound();
      return { app: null, rows: [], error: error.message };
    });

  if (!state.app) {
    return (
      <AppShell active="Applications">
        <PageHeader title="Application domains" description="Hostnames attached to this app through generated Caddy labels" />
        <div className="p-4 lg:p-7">
          <EmptyState icon={Globe2} title="Domains could not load" description={state.error} />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell active="Applications">
      <PageHeader
        title={`${state.app.name} domains`}
        description="Hostnames attached to this app through generated Caddy labels"
        actions={
          <Link href="/domains/new" className="flex h-10 items-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white hover:bg-slate-800">
            <Plus size={16} />
            Add domain
          </Link>
        }
      />
      <AppTabs name={state.app.name} active="Domains" />
      <div className="p-4 lg:p-7">
        {state.rows.length ? (
          <section className="rounded-lg border border-slate-200 bg-white">
            <div className="divide-y divide-slate-100">
              {state.rows.map((domain) => (
                <div key={domain.host} className="flex flex-col gap-3 px-5 py-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex size-9 items-center justify-center rounded-md bg-sky-50 text-sky-700">
                      <Globe2 size={17} />
                    </div>
                    <div>
                      <p className="font-medium">{domain.host}</p>
                      <p className="text-sm text-slate-500">{domain.target}</p>
                    </div>
                  </div>
                  <Pill tone={domain.tls === "active" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}>{domain.tls}</Pill>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <EmptyState
            icon={Globe2}
            title="No domains attached"
            description="Attach a hostname when this app needs public HTTP routing."
            action={<Link href="/domains/new" className="rounded-md bg-slate-950 px-3 py-2 text-sm font-medium text-white">Add domain</Link>}
          />
        )}
      </div>
    </AppShell>
  );
}
