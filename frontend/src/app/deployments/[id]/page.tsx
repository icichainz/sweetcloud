import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, CircleAlert, RotateCw } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { EmptyState, PageHeader, Pill } from "@/components/ui";
import { ApiError, api } from "@/lib/api";

export default async function DeploymentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const deploy = await api.getDeployment(id).catch((error: Error) => {
    if (error instanceof ApiError && error.status === 404) notFound();
    return null;
  });

  if (!deploy) {
    return (
      <AppShell active="Deployments">
        <PageHeader title="Deployment unavailable" description="Deployment job details, command output, and retry controls" />
        <div className="p-4 lg:p-7">
          <EmptyState icon={CircleAlert} title="Deployment could not load" description="Check that the backend API is running and reachable." />
        </div>
      </AppShell>
    );
  }

  const success = deploy.state === "success";

  return (
    <AppShell active="Deployments">
      <PageHeader
        title={deploy.id}
        description="Deployment job details, command output, and retry controls"
        actions={
          <>
            <Link href="/deployments" className="flex h-10 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
              <ArrowLeft size={16} />
              Deployments
            </Link>
            <button
              className="flex h-10 cursor-not-allowed items-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white opacity-60"
              disabled
              title="Retry from deployment history is pending backend support"
            >
              <RotateCw size={16} />
              Retry
            </button>
          </>
        }
      />

      <div className="grid gap-5 p-4 lg:grid-cols-[1fr_340px] lg:p-7">
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className={`flex size-10 items-center justify-center rounded-md ${success ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
              {success ? <CheckCircle2 size={18} /> : <CircleAlert size={18} />}
            </div>
            <div>
              <h2 className="text-base font-semibold">{deploy.app}</h2>
              <p className="text-sm text-slate-500">{deploy.event}</p>
            </div>
          </div>
          <pre className="mt-5 overflow-x-auto rounded-md bg-slate-950 p-4 text-xs leading-6 text-slate-100">
{`$ docker compose pull ${deploy.app}
Pulled ${deploy.image}

$ docker compose up -d ${deploy.app}
Container ${deploy.app} ${success ? "recreated" : "reported an unhealthy restart"}

$ docker inspect --format '{{.State.Health.Status}}' ${deploy.app}
${success ? "healthy" : "starting"}`}
          </pre>
        </section>

        <aside className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-base font-semibold">Job metadata</h2>
          <div className="mt-5 space-y-4 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">State</span>
              <Pill tone={success ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}>{deploy.state}</Pill>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Actor</span>
              <span className="font-medium">{deploy.actor}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Duration</span>
              <span className="font-medium">{deploy.duration}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500">Image</span>
              <span className="font-mono text-xs">{deploy.image}</span>
            </div>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}
