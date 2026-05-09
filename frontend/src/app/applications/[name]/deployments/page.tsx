import { notFound } from "next/navigation";
import { CheckCircle2, CircleAlert } from "lucide-react";
import Link from "next/link";
import { AppTabs } from "@/components/app-tabs";
import { AppShell } from "@/components/app-shell";
import { EmptyState, PageHeader, Pill } from "@/components/ui";
import { ApiError, api } from "@/lib/api";

export default async function AppDeploymentsPage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const state = await api
    .getApplication(decodeURIComponent(name))
    .then(async (app) => ({ app, rows: (await api.listDeployments(app.project)).filter((deploy) => deploy.app === app.name), error: "" }))
    .catch((error: Error) => {
      if (error instanceof ApiError && error.status === 404) notFound();
      return { app: null, rows: [], error: error.message };
    });

  if (!state.app) {
    return (
      <AppShell active="Applications">
        <PageHeader title="Application deployments" description="Deployment history filtered to this application" />
        <div className="p-4 lg:p-7">
          <EmptyState icon={CircleAlert} title="Deployments could not load" description={state.error} />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell active="Applications">
      <PageHeader title={`${state.app.name} deployments`} description="Deployment history filtered to this application" />
      <AppTabs name={state.app.name} active="Deployments" />
      <div className="p-4 lg:p-7">
        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="divide-y divide-slate-100">
            {state.rows.length ? state.rows.map((deploy) => (
              <Link key={deploy.id} href={`/deployments/${deploy.id}`} className="grid gap-4 px-5 py-4 hover:bg-slate-50 md:grid-cols-[32px_1fr_120px_90px] md:items-center">
                <div className={`flex size-8 items-center justify-center rounded-full ${deploy.state === "success" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                  {deploy.state === "success" ? <CheckCircle2 size={16} /> : <CircleAlert size={16} />}
                </div>
                <div>
                  <p className="font-medium">{deploy.event}</p>
                  <p className="font-mono text-xs text-slate-500">{deploy.image}</p>
                </div>
                <Pill tone={deploy.state === "success" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}>{deploy.state}</Pill>
                <p className="text-sm text-slate-500">{deploy.time}</p>
              </Link>
            )) : <div className="p-5"><EmptyState icon={CheckCircle2} title="No deployments" description="Deploy this application to create the first deployment record." /></div>}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
