import { notFound } from "next/navigation";
import { CheckCircle2, CircleAlert, Info } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { ProjectTabs } from "@/components/project-tabs";
import { PageHeader, Pill } from "@/components/ui";
import { ApiError, api } from "@/lib/api";

export default async function ProjectActivityPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const state = await Promise.all([api.getProject(slug), api.listActivity(slug)])
    .then(([project, rows]) => ({ project, rows, error: "" }))
    .catch((error: Error) => {
      if (error instanceof ApiError && error.status === 404) notFound();
      return { project: null, rows: [], error: error.message };
    });

  if (!state.project) {
    return (
      <AppShell active="Projects">
        <PageHeader title="Project activity" description="Audit events related to this project's resources" />
        <div className="p-4 lg:p-7">
          <section className="rounded-lg border border-slate-200 bg-white p-5 text-sm text-slate-600">{state.error}</section>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell active="Projects">
      <PageHeader title={`${state.project.name} activity`} description="Audit events related to this project's resources" />
      <ProjectTabs slug={state.project.slug} active="Activity" />
      <div className="p-4 lg:p-7">
        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="divide-y divide-slate-100">
            {state.rows.length ? state.rows.map((item) => {
              const Icon = item.severity === "success" ? CheckCircle2 : item.severity === "warning" ? CircleAlert : Info;
              const tone = item.severity === "success" ? "text-emerald-700 bg-emerald-50" : item.severity === "warning" ? "text-amber-700 bg-amber-50" : "text-sky-700 bg-sky-50";
              return (
                <div key={`${item.event}-${item.time}`} className="grid gap-4 px-5 py-4 md:grid-cols-[32px_1fr_140px_90px] md:items-center">
                  <div className={`flex size-8 items-center justify-center rounded-full ${tone}`}>
                    <Icon size={16} />
                  </div>
                  <div>
                    <p className="font-medium">{item.event}</p>
                    <p className="text-sm text-slate-500">{item.target}</p>
                  </div>
                  <Pill tone="bg-slate-100 text-slate-700">{item.actor}</Pill>
                  <p className="text-sm text-slate-500">{item.time}</p>
                </div>
              );
            }) : <div className="p-5 text-sm text-slate-500">No activity recorded for this project yet.</div>}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
