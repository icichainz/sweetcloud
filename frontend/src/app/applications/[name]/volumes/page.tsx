import { notFound } from "next/navigation";
import { HardDrive, Plus } from "lucide-react";
import { AppTabs } from "@/components/app-tabs";
import { AppShell } from "@/components/app-shell";
import { EmptyState, PageHeader, Pill } from "@/components/ui";
import { ApiError, api } from "@/lib/api";

export default async function AppVolumesPage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const state = await api
    .getApplication(decodeURIComponent(name))
    .then(async (app) => ({ app, rows: (await api.listVolumes(app.project)).filter((volume) => volume.app === app.name), error: "" }))
    .catch((error: Error) => {
      if (error instanceof ApiError && error.status === 404) notFound();
      return { app: null, rows: [], error: error.message };
    });

  if (!state.app) {
    return (
      <AppShell active="Applications">
        <PageHeader title="Application volumes" description="Persistent mounts used by this Compose project" />
        <div className="p-4 lg:p-7">
          <EmptyState icon={HardDrive} title="Volumes could not load" description={state.error} />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell active="Applications">
      <PageHeader
        title={`${state.app.name} volumes`}
        description="Persistent mounts used by this Compose project"
        actions={
          <button
            className="flex h-10 cursor-not-allowed items-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white opacity-60"
            disabled
            title="Volume creation is pending backend support"
          >
            <Plus size={16} />
            Add volume
          </button>
        }
      />
      <AppTabs name={state.app.name} active="Volumes" />
      <div className="p-4 lg:p-7">
        {state.rows.length ? (
          <section className="rounded-lg border border-slate-200 bg-white">
            <div className="divide-y divide-slate-100">
              {state.rows.map((volume) => (
                <div key={volume.name} className="grid gap-4 px-5 py-4 md:grid-cols-[1fr_160px_120px] md:items-center">
                  <div className="flex items-center gap-3">
                    <div className="flex size-9 items-center justify-center rounded-md bg-orange-50 text-orange-700">
                      <HardDrive size={17} />
                    </div>
                    <div>
                      <p className="font-mono text-sm font-medium">{volume.name}</p>
                      <p className="text-xs text-slate-500">{volume.mount}</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600">{volume.size}</p>
                  <Pill tone={volume.backup === "enabled" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-700"}>{volume.backup}</Pill>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <EmptyState icon={HardDrive} title="No persistent volumes" description="This app is currently stateless." />
        )}
      </div>
    </AppShell>
  );
}
