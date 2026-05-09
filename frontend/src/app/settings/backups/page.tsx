import { ArrowLeft, Archive } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { ManualBackupForm } from "@/components/forms-settings";
import { EmptyState, PageHeader, Pill } from "@/components/ui";
import { api } from "@/lib/api";

export default async function BackupSettingsPage() {
  const state = await api
    .listBackups()
    .then((backups) => ({ backups, error: "" }))
    .catch((error: Error) => ({ backups: [], error: error.message }));

  return (
    <AppShell active="Settings">
      <PageHeader
        title="Backups"
        description="Schedule and inspect volume backups for stateful Compose services"
        actions={
          <Link href="/settings" className="flex h-10 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
            <ArrowLeft size={16} />
            Settings
          </Link>
        }
      />
      <div className="grid gap-5 p-4 lg:grid-cols-[1fr_340px] lg:p-7">
        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-base font-semibold">Volume jobs</h2>
            <p className="text-sm text-slate-500">The backend can run these with scripts or native Go workers.</p>
          </div>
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
                <EmptyState icon={Archive} title="No backup jobs" description="Backup jobs will appear after volumes are configured for backup." />
              </div>
            )}
          </div>
        </section>
        <aside className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-base font-semibold">Manual backup</h2>
          <p className="mt-2 text-sm text-slate-500">Run an immediate backup before risky deployments.</p>
          <ManualBackupForm />
        </aside>
      </div>
    </AppShell>
  );
}
