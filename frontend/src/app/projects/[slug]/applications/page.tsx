import { notFound } from "next/navigation";
import Link from "next/link";
import { Plus } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { ProjectTabs } from "@/components/project-tabs";
import { ApplicationTable, EmptyState, PageHeader } from "@/components/ui";
import { ApiError, api } from "@/lib/api";

export default async function ProjectApplicationsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const state = await Promise.all([api.getProject(slug), api.listApplications(slug)])
    .then(([project, apps]) => ({ project, apps, error: "" }))
    .catch((error: Error) => {
      if (error instanceof ApiError && error.status === 404) notFound();
      return { project: null, apps: [], error: error.message };
    });

  if (!state.project) {
    return (
      <AppShell active="Projects">
        <PageHeader title="Project applications" description="Applications owned by this project" />
        <div className="p-4 lg:p-7">
          <EmptyState icon={Plus} title="Applications could not load" description={state.error} />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell active="Projects">
      <PageHeader
        title={`${state.project.name} applications`}
        description="Applications owned by this project"
        actions={
          <Link href="/applications/new" className="flex h-10 items-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white hover:bg-slate-800">
            <Plus size={16} />
            New app
          </Link>
        }
      />
      <ProjectTabs slug={state.project.slug} active="Applications" />
      <div className="p-4 lg:p-7">
        <section className="rounded-lg border border-slate-200 bg-white">
          {state.apps.length ? <ApplicationTable rows={state.apps} /> : <div className="p-5"><EmptyState icon={Plus} title="No applications" description="This project does not have any applications yet." /></div>}
        </section>
      </div>
    </AppShell>
  );
}
