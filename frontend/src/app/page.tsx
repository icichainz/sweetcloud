import {
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  Clock3,
  Container,
  Database,
  ListFilter,
  Lock,
  Network,
  Play,
  Plus,
  RefreshCcw,
  Search,
  Server,
} from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { ApplicationTable, EmptyState, MetricCard, PageHeader, Pill } from "@/components/ui";
import { hostServices, resources } from "@/lib/data";
import { api } from "@/lib/api";

export default async function Home() {
  const state = await Promise.all([api.listApplications(), api.listDeployments()])
    .then(([apps, deployments]) => ({ apps, deployments, error: "" }))
    .catch((error: Error) => ({ apps: [], deployments: [], error: error.message }));

  return (
    <AppShell active="Dashboard">
      <PageHeader
        title="Deployment dashboard"
        description="Docker Compose, Caddy labels, and host runtime state"
        actions={
          <>
            <div className="flex h-10 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-500">
              <Search size={16} />
              <span className="hidden sm:inline">Search apps</span>
            </div>
            <button
              className="flex h-10 cursor-not-allowed items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 opacity-60"
              disabled
              title="Filtering is pending frontend state support"
            >
              <ListFilter size={16} />
              Filter
            </button>
            <Link href="/applications/new" className="flex h-10 items-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white hover:bg-slate-800">
              <Plus size={16} />
              New app
            </Link>
          </>
        }
      />

      <div className="grid gap-5 p-4 lg:grid-cols-[1fr_360px] lg:p-7">
        <div className="space-y-5">
          <div className="grid gap-4 md:grid-cols-4">
            {resources.map((item) => (
              <MetricCard key={item.label} {...item} />
            ))}
          </div>

          <section className="rounded-lg border border-slate-200 bg-white">
            <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold">Applications</h2>
                <p className="text-sm text-slate-500">Compose projects managed by this node</p>
              </div>
              <button
                className="flex h-9 cursor-not-allowed items-center gap-2 rounded-md border border-slate-200 px-3 text-sm font-medium text-slate-700 opacity-60"
                disabled
                title="Docker sync is pending backend support"
              >
                <RefreshCcw size={15} />
                Sync Docker
              </button>
            </div>
            {state.error ? (
              <div className="p-5">
                <EmptyState icon={CircleAlert} title="Runtime data could not load" description={state.error} />
              </div>
            ) : state.apps.length ? (
              <ApplicationTable dense rows={state.apps} />
            ) : (
              <div className="p-5">
                <EmptyState icon={Container} title="No applications" description="Create an application to start tracking runtime state." />
              </div>
            )}
          </section>

          <section className="grid gap-5 xl:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">Deployment activity</h2>
                <Clock3 size={17} className="text-slate-400" />
              </div>
              <div className="mt-5 space-y-4">
                {state.deployments.length ? state.deployments.slice(0, 3).map((deploy) => (
                  <div key={deploy.id} className="flex gap-3">
                    <div
                      className={`mt-1 flex size-7 shrink-0 items-center justify-center rounded-full ${
                        deploy.state === "success"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {deploy.state === "success" ? <CheckCircle2 size={15} /> : <CircleAlert size={15} />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{deploy.app}</p>
                      <p className="text-sm text-slate-600">{deploy.event}</p>
                      <p className="mt-1 text-xs text-slate-400">
                        {deploy.actor} · {deploy.time}
                      </p>
                    </div>
                  </div>
                )) : (
                  <p className="text-sm text-slate-500">No deployment events yet.</p>
                )}
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">Host services</h2>
                <Server size={17} className="text-slate-400" />
              </div>
              <div className="mt-5 grid gap-3">
                {hostServices.map(([name, detail, state]) => {
                  const Icon = name.includes("Docker")
                    ? Container
                    : name.includes("Caddy")
                      ? Lock
                      : name.includes("Network")
                        ? Network
                        : Database;

                  return (
                    <div key={name} className="flex items-center justify-between rounded-md border border-slate-100 p-3">
                      <div className="flex items-center gap-3">
                        <div className="flex size-9 items-center justify-center rounded-md bg-slate-100 text-slate-700">
                          <Icon size={17} />
                        </div>
                        <div>
                          <p className="text-sm font-medium">{name}</p>
                          <p className="text-xs text-slate-500">{detail}</p>
                        </div>
                      </div>
                      <Pill tone="bg-emerald-50 text-emerald-700">{state}</Pill>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Create app</h2>
              <Link href="/templates" className="flex h-8 items-center gap-1 rounded-md border border-slate-200 px-2 text-xs font-medium text-slate-600 hover:bg-slate-50">
                Template
                <ChevronDown size={14} />
              </Link>
            </div>

            <div className="mt-5 space-y-4 text-sm text-slate-600">
              <p>Create an application from an image, attach it to a project, then run the deploy action from the app detail screen.</p>
              <div className="rounded-md border border-slate-100 bg-slate-50 p-3 font-mono text-xs text-slate-600">
                image + project + optional domain + port + env
              </div>
              <Link href="/applications/new" className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white hover:bg-slate-800">
                <Play size={16} />
                Create app
              </Link>
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Generated route</h2>
              <ArrowUpRight size={17} className="text-slate-400" />
            </div>
            <pre className="mt-4 overflow-x-auto rounded-md bg-slate-950 p-4 text-xs leading-6 text-slate-100">
{`labels:
  caddy: billing.example.com
  caddy.reverse_proxy: "{{upstreams 3000}}"
networks:
  sweetcloud:
    external: true`}
            </pre>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
