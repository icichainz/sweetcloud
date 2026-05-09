import { PackageCheck, Plus } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { EmptyState, PageHeader, Pill } from "@/components/ui";
import { api } from "@/lib/api";

export default async function RegistriesPage() {
  const state = await api
    .listRegistries()
    .then((registries) => ({ registries, error: "" }))
    .catch((error: Error) => ({ registries: [], error: error.message }));

  return (
    <AppShell active="Registries">
      <PageHeader
        title="Registries"
        description="Docker registry credentials used when pulling private images"
        actions={
          <button
            className="flex h-10 cursor-not-allowed items-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white opacity-60"
            disabled
            title="Registry creation is pending backend support"
          >
            <Plus size={16} />
            Add registry
          </button>
        }
      />
      <div className="p-4 lg:p-7">
        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="divide-y divide-slate-100">
            {state.error ? (
              <div className="p-5">
                <EmptyState icon={PackageCheck} title="Registries could not load" description={state.error} />
              </div>
            ) : state.registries.length ? state.registries.map((registry) => (
              <div key={registry.host} className="grid gap-4 px-5 py-4 md:grid-cols-[1fr_140px_160px_100px] md:items-center">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-md bg-indigo-50 text-indigo-700">
                    <PackageCheck size={17} />
                  </div>
                  <div>
                    <p className="font-medium">{registry.name}</p>
                    <p className="font-mono text-xs text-slate-500">{registry.host}</p>
                  </div>
                </div>
                <p className="text-sm text-slate-600">{registry.auth}</p>
                <Pill tone={registry.status === "connected" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}>{registry.status}</Pill>
                <p className="text-sm text-slate-500">{registry.updated}</p>
              </div>
            )) : (
              <div className="p-5">
                <EmptyState icon={PackageCheck} title="No registries" description="Registry credentials will appear here once configured." />
              </div>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
