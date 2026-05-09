import { notFound } from "next/navigation";
import { Save } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { ProjectTabs } from "@/components/project-tabs";
import { ConfirmPanel, EmptyState, PageHeader } from "@/components/ui";
import { ApiError, api } from "@/lib/api";

export default async function ProjectSettingsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await api.getProject(slug).catch((error: Error) => {
    if (error instanceof ApiError && error.status === 404) notFound();
    return null;
  });

  if (!project) {
    return (
      <AppShell active="Projects">
        <PageHeader title="Project settings" description="Project ownership, default policies, and destructive actions" />
        <div className="p-4 lg:p-7">
          <EmptyState icon={Save} title="Settings could not load" description="Check that the backend API is running and reachable." />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell active="Projects">
      <PageHeader
        title={`${project.name} settings`}
        description="Project ownership, default policies, and destructive actions"
        actions={
          <button
            className="flex h-10 cursor-not-allowed items-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white opacity-60"
            disabled
            title="Project settings persistence is pending backend support"
          >
            <Save size={16} />
            Save
          </button>
        }
      />
      <ProjectTabs slug={project.slug} active="Settings" />
      <div className="grid gap-5 p-4 lg:grid-cols-[1fr_360px] lg:p-7">
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-base font-semibold">Project settings</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="field-label">Name</span>
              <input className="field" defaultValue={project.name} disabled />
            </label>
            <label className="block">
              <span className="field-label">Slug</span>
              <input className="field font-mono text-xs" defaultValue={project.slug} disabled />
            </label>
            <label className="block">
              <span className="field-label">Owner</span>
              <input className="field" defaultValue={project.owner} disabled />
            </label>
            <label className="block">
              <span className="field-label">Environment</span>
              <input className="field" defaultValue={project.environment} disabled />
            </label>
            <label className="block md:col-span-2">
              <span className="field-label">Description</span>
              <textarea className="field min-h-24 resize-none" defaultValue={project.description} disabled />
            </label>
          </div>
        </section>
        <ConfirmPanel
          title="Delete project"
          description="Project deletion should require moving or deleting all owned resources first."
          actionLabel="Delete project"
        />
      </div>
    </AppShell>
  );
}
