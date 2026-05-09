import { Database, Plus } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { EmptyState, PageHeader, Pill } from "@/components/ui";
import { api } from "@/lib/api";

export default async function ServicesPage() {
  const state = await api
    .listServices()
    .then((services) => ({ services, error: "" }))
    .catch((error: Error) => ({ services: [], error: error.message }));

  return (
    <AppShell active="Services">
      <PageHeader
        title="Services"
        description="Managed add-ons and platform services running as Compose projects"
        actions={
          <button
            className="flex h-10 cursor-not-allowed items-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white opacity-60"
            disabled
            title="Service creation is pending backend support"
          >
            <Plus size={16} />
            Add service
          </button>
        }
      />
      <div className="p-4 lg:p-7">
        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="divide-y divide-slate-100">
            {state.error ? (
              <div className="p-5">
                <EmptyState icon={Database} title="Services could not load" description={state.error} />
              </div>
            ) : state.services.length ? state.services.map((service) => (
              <div key={service.name} className="grid gap-4 px-5 py-4 md:grid-cols-[1fr_140px_150px_110px] md:items-center">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-md bg-violet-50 text-violet-700">
                    <Database size={17} />
                  </div>
                  <div>
                    <p className="font-medium">{service.name}</p>
                    <p className="font-mono text-xs text-slate-500">{service.image}</p>
                  </div>
                </div>
                <p className="text-sm text-slate-600">{service.kind}</p>
                <p className="font-mono text-sm text-slate-600">{service.port}</p>
                <Pill tone="bg-emerald-50 text-emerald-700">{service.status}</Pill>
              </div>
            )) : (
              <div className="p-5">
                <EmptyState icon={Database} title="No services" description="Managed services will appear here once registered by the backend." />
              </div>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
