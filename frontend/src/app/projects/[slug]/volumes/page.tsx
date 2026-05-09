import { notFound } from "next/navigation";
import { HardDrive } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { ProjectTabs } from "@/components/project-tabs";
import { EmptyState, PageHeader, Pill } from "@/components/ui";
import { ApiError, api } from "@/lib/api";

export default async function ProjectVolumesPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const state = await Promise.all([api.getProject(slug), api.listVolumes(slug)])
    .then(([project, rows]) => ({ project, rows, error: "" }))
    .catch((error: Error) => {
      if (error instanceof ApiError && error.status === 404) notFound();
      return { project: null, rows: [], error: error.message };
    });

  if (!state.project) {
    return (
      <AppShell active="Projects">
        <PageHeader title="Project volumes" description="Persistent storage assigned to resources in this project" />
        <div className="p-4 lg:p-7">
          <EmptyState icon={HardDrive} title="Volumes could not load" description={state.error} />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell active="Projects">
      <PageHeader title={`${state.project.name} volumes`} description="Persistent storage assigned to resources in this project" />
      <ProjectTabs slug={state.project.slug} active="Volumes" />
      <div className="p-4 lg:p-7">
        {state.rows.length ? (
          <section className="rounded-lg border border-slate-200 bg-white">
            <div className="divide-y divide-slate-100">
              {state.rows.map((volume) => (
                <div key={volume.name} className="grid gap-4 px-5 py-4 md:grid-cols-[1fr_140px_130px_120px] md:items-center">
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
              ))}
            </div>
          </section>
        ) : (
          <EmptyState icon={HardDrive} title="No project volumes" description="This project does not currently own persistent Docker volumes." />
        )}
      </div>
    </AppShell>
  );
}
