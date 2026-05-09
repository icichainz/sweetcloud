import { Plus, RefreshCcw, Search } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { ApplicationTable, EmptyState, PageHeader, Pill } from "@/components/ui";
import { api } from "@/lib/api";

export default async function ApplicationsPage() {
  const state = await api
    .listApplications()
    .then((apps) => ({ apps, error: "" }))
    .catch((error: Error) => ({ apps: [], error: error.message }));
  const running = state.apps.filter((app) => app.status === "running").length;
  const needsAttention = state.apps.filter((app) => app.status !== "running").length;
  const publicRoutes = state.apps.filter((app) => app.domain && app.domain !== "internal").length;

  return (
    <AppShell active="Applications">
      <PageHeader
        title="Applications"
        description="Manage Docker Compose projects, runtime state, ports, and generated proxy labels"
        actions={
          <>
            <div className="flex h-10 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-500">
              <Search size={16} />
              <span className="hidden sm:inline">Search applications</span>
            </div>
            <button
              className="flex h-10 cursor-not-allowed items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 opacity-60"
              disabled
              title="Docker sync is pending backend support"
            >
              <RefreshCcw size={16} />
              Sync
            </button>
            <Link href="/applications/new" className="flex h-10 items-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white hover:bg-slate-800">
              <Plus size={16} />
              New app
            </Link>
          </>
        }
      />

      <div className="space-y-5 p-4 lg:p-7">
        <div className="grid gap-4 md:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-sm font-medium text-slate-500">Total apps</p>
            <p className="mt-3 text-2xl font-semibold">{state.apps.length}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-sm font-medium text-slate-500">Running</p>
            <p className="mt-3 text-2xl font-semibold">{running}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-sm font-medium text-slate-500">Needs attention</p>
            <p className="mt-3 text-2xl font-semibold">{needsAttention}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-sm font-medium text-slate-500">Public routes</p>
            <p className="mt-3 text-2xl font-semibold">{publicRoutes}</p>
          </div>
        </div>

        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold">Compose projects</h2>
              <p className="text-sm text-slate-500">The backend will map these rows to app records and compose files.</p>
            </div>
            <Pill tone="bg-slate-100 text-slate-700">single node</Pill>
          </div>
          {state.error ? (
            <div className="p-5">
              <EmptyState icon={RefreshCcw} title="Applications could not load" description={state.error} />
            </div>
          ) : state.apps.length ? (
            <ApplicationTable rows={state.apps} />
          ) : (
            <div className="p-5">
              <EmptyState icon={Plus} title="No applications yet" description="Create an application to generate its Compose project and deploy it." action={<Link href="/applications/new" className="rounded-md bg-slate-950 px-3 py-2 text-sm font-medium text-white">New app</Link>} />
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
