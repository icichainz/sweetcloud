import { HardDrive, Plus } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { EmptyState, PageHeader, Pill } from "@/components/ui";
import { api } from "@/lib/api";

export default async function VolumesPage() {
  const state = await api
    .listVolumes()
    .then((volumes) => ({ volumes, error: "" }))
    .catch((error: Error) => ({ volumes: [], error: error.message }));

  return (
    <AppShell active="Volumes">
      <PageHeader
        title="Volumes"
        description="Persistent Docker volumes, mounts, sizes, and backup coverage"
        actions={
          <button
            className="flex h-10 cursor-not-allowed items-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white opacity-60"
            disabled
            title="Volume creation is pending backend support"
          >
            <Plus size={16} />
            Create volume
          </button>
        }
      />
      <div className="p-4 lg:p-7">
        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="divide-y divide-slate-100">
            {state.error ? (
              <div className="p-5">
                <EmptyState icon={HardDrive} title="Volumes could not load" description={state.error} />
              </div>
            ) : state.volumes.length ? state.volumes.map((volume) => (
              <div key={volume.name} className="grid gap-4 px-5 py-4 md:grid-cols-[1fr_150px_130px_120px] md:items-center">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-md bg-orange-50 text-orange-700">
                    <HardDrive size={17} />
                  </div>
                  <div>
                    <p className="font-mono text-sm font-medium">{volume.name}</p>
                    <p className="text-xs text-slate-500">{volume.mount}</p>
                  </div>
                </div>
                <p className="text-sm text-slate-600">{volume.app}</p>
                <p className="text-sm text-slate-600">{volume.size}</p>
                <Pill tone={volume.backup === "enabled" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-700"}>{volume.backup}</Pill>
              </div>
            )) : (
              <div className="p-5">
                <EmptyState icon={HardDrive} title="No volumes" description="Persistent volumes will appear after applications declare mounts." />
              </div>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
