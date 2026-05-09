import { Archive, Play, RotateCcw } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { EmptyState, PageHeader, Pill } from "@/components/ui";
import { api } from "@/lib/api";

export default async function BackupsPage() {
  const state = await api
    .listBackups()
    .then((backups) => ({ backups, error: "" }))
    .catch((error: Error) => ({ backups: [], error: error.message }));

  return (
    <AppShell active="Backups">
      <PageHeader
        title="Backups"
        description="Run, inspect, and restore volume backups for stateful applications"
        actions={
          <button
            className="flex h-10 cursor-not-allowed items-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white opacity-60"
            disabled
            title="Manual backup execution is pending backend support"
          >
            <Play size={16} />
            Run backup
          </button>
        }
      />
      <div className="grid gap-5 p-4 lg:grid-cols-[1fr_340px] lg:p-7">
        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="divide-y divide-slate-100">
            {state.error ? (
              <div className="p-5">
                <EmptyState icon={Archive} title="Backups could not load" description={state.error} />
              </div>
            ) : state.backups.length ? state.backups.map((job) => (
              <div key={job.volume} className="grid gap-4 px-5 py-4 md:grid-cols-[1fr_130px_120px_100px] md:items-center">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-md bg-slate-100 text-slate-700">
                    <Archive size={17} />
                  </div>
                  <div>
                    <p className="font-mono text-sm font-medium">{job.volume}</p>
                    <p className="text-xs text-slate-500">{job.app}</p>
                  </div>
                </div>
                <p className="text-sm text-slate-600">{job.schedule}</p>
                <p className="text-sm text-slate-500">{job.last_run}</p>
                <Pill tone={job.status === "success" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}>{job.status}</Pill>
              </div>
            )) : (
              <div className="p-5">
                <EmptyState icon={Archive} title="No backups" description="Backup jobs will appear after volumes are configured for backup." />
              </div>
            )}
          </div>
        </section>
        <aside className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-base font-semibold">Restore point</h2>
          <p className="mt-2 text-sm text-slate-500">Restore actions should stop the app before replacing a mounted volume.</p>
          <button
            className="mt-5 flex h-10 w-full cursor-not-allowed items-center justify-center gap-2 rounded-md border border-slate-200 px-3 text-sm font-medium text-slate-700 opacity-60"
            disabled
            title="Restore support is pending backend support"
          >
            <RotateCcw size={16} />
            Restore selected
          </button>
        </aside>
      </div>
    </AppShell>
  );
}
