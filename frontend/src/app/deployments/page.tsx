import { CheckCircle2, CircleAlert, Play, RotateCw, SquareTerminal } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { EmptyState, PageHeader, Pill } from "@/components/ui";
import { api } from "@/lib/api";

export default async function DeploymentsPage() {
  const state = await api
    .listDeployments()
    .then((deployments) => ({ deployments, error: "" }))
    .catch((error: Error) => ({ deployments: [], error: error.message }));

  return (
    <AppShell active="Deployments">
      <PageHeader
        title="Deployments"
        description="Track image pulls, compose updates, container restarts, and generated Caddy label syncs"
        actions={
          <>
            <button
              className="flex h-10 cursor-not-allowed items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 opacity-60"
              disabled
              title="Retry support is pending backend support"
            >
              <RotateCw size={16} />
              Retry failed
            </button>
            <Link href="/applications/new" className="flex h-10 items-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white hover:bg-slate-800">
              <Play size={16} />
              Deploy image
            </Link>
          </>
        }
      />

      <div className="grid gap-5 p-4 lg:grid-cols-[1fr_340px] lg:p-7">
        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-base font-semibold">Recent jobs</h2>
            <p className="text-sm text-slate-500">Each job should become an auditable backend record.</p>
          </div>
          <div className="divide-y divide-slate-100">
            {state.error ? (
              <div className="p-5">
                <EmptyState icon={SquareTerminal} title="Deployments could not load" description={state.error} />
              </div>
            ) : state.deployments.length ? state.deployments.map((deploy) => (
              <div key={deploy.id} className="grid gap-4 px-5 py-4 md:grid-cols-[32px_1fr_110px_90px] md:items-center">
                <div
                  className={`flex size-8 items-center justify-center rounded-full ${
                    deploy.state === "success" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {deploy.state === "success" ? <CheckCircle2 size={16} /> : <CircleAlert size={16} />}
                </div>
                <div className="min-w-0">
                  <Link href={`/deployments/${deploy.id}`} className="font-medium hover:text-teal-700">
                    {deploy.app}
                  </Link>
                  <p className="text-sm text-slate-600">{deploy.event}</p>
                  <p className="mt-1 truncate font-mono text-xs text-slate-400">{deploy.image}</p>
                </div>
                <Pill tone={deploy.state === "success" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}>
                  {deploy.state}
                </Pill>
                <div className="text-sm text-slate-500">
                  <p>{deploy.time}</p>
                  <p className="text-xs">{deploy.duration}</p>
                </div>
              </div>
            )) : (
              <div className="p-5">
                <EmptyState icon={Play} title="No deployments yet" description="Deployment jobs will appear here after an application is deployed." />
              </div>
            )}
          </div>
        </section>

        <aside className="space-y-5">
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-base font-semibold">Deploy command</h2>
            <pre className="mt-4 overflow-x-auto rounded-md bg-slate-950 p-4 text-xs leading-6 text-slate-100">
{`docker compose pull
docker compose up -d
docker image prune -f`}
            </pre>
          </section>
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-md bg-slate-100 text-slate-700">
                <SquareTerminal size={17} />
              </div>
              <div>
                <p className="text-sm font-medium">Job logs</p>
                <p className="text-xs text-slate-500">Stream output from the Go worker.</p>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
