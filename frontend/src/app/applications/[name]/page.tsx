import { notFound } from "next/navigation";
import { ArrowLeft, Globe2, RotateCw, SquareTerminal } from "lucide-react";
import Link from "next/link";
import { AppTabs } from "@/components/app-tabs";
import { AppShell } from "@/components/app-shell";
import { DeployApplicationButton } from "@/components/app-lifecycle-actions";
import { EmptyState, PageHeader, Pill } from "@/components/ui";
import { ApiError, api } from "@/lib/api";

export default async function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ name: string }>;
}) {
  const { name } = await params;
  const app = await api.getApplication(decodeURIComponent(name)).catch((error: Error) => {
    if (error instanceof ApiError && error.status === 404) notFound();
    return null;
  });

  if (!app) {
    return (
      <AppShell active="Applications">
        <PageHeader title="Application unavailable" description="SweetCloud could not load this application from the API" />
        <div className="p-4 lg:p-7">
          <EmptyState icon={SquareTerminal} title="Application could not load" description="Check that the backend API is running and reachable." />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell active="Applications">
      <PageHeader
        title={app.name}
        description="Application runtime, generated labels, environment contract, and lifecycle actions"
        actions={
          <>
            <Link href="/applications" className="flex h-10 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
              <ArrowLeft size={16} />
              Back
            </Link>
            <Link href={`/applications/${app.name}/logs`} className="flex h-10 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
              <SquareTerminal size={16} />
              Logs
            </Link>
            <DeployApplicationButton name={app.name} label="Redeploy" variant="primary" />
          </>
        }
      />
      <AppTabs name={app.name} active="Overview" />

      <div className="grid gap-5 p-4 lg:grid-cols-[1fr_360px] lg:p-7">
        <div className="space-y-5">
          <section className="grid gap-4 md:grid-cols-4">
            {[
              ["Status", app.status],
              ["Health", app.health],
              ["CPU", app.cpu],
              ["Memory", app.memory],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg border border-slate-200 bg-white p-4">
                <p className="text-sm font-medium text-slate-500">{label}</p>
                <p className="mt-3 text-2xl font-semibold">{value}</p>
              </div>
            ))}
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-base font-semibold">Runtime configuration</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="field-label">Image</span>
                <input className="field font-mono text-xs" defaultValue={app.image} />
              </label>
              <label className="block">
                <span className="field-label">Internal port</span>
                <input className="field" defaultValue={app.port} />
              </label>
              <label className="block">
                <span className="field-label">Domain</span>
                <input className="field" defaultValue={app.domain} />
              </label>
              <label className="block">
                <span className="field-label">Project</span>
                <input className="field" defaultValue={app.project} />
              </label>
              <label className="block">
                <span className="field-label">Replicas</span>
                <input className="field" defaultValue={app.replicas} />
              </label>
            </div>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Public route</h2>
              <Globe2 size={17} className="text-sky-700" />
            </div>
            <p className="mt-4 text-sm text-slate-600">{app.domain}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Pill tone="bg-emerald-50 text-emerald-700">TLS active</Pill>
              <Pill tone="bg-slate-100 text-slate-700">Caddy labels</Pill>
            </div>
          </section>
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-base font-semibold">Lifecycle</h2>
            <div className="mt-4 grid gap-2">
              <DeployApplicationButton name={app.name} label="Deploy" fullWidth />
              <button
                className="flex h-10 items-center justify-center gap-2 rounded-md border border-slate-200 px-3 text-sm font-medium text-slate-700 opacity-60"
                disabled
                title="Restart action is pending backend support"
              >
                <RotateCw size={16} />
                Restart
              </button>
            </div>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
