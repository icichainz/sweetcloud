import Link from "next/link";
import { FolderKanban, Plus } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { EmptyState, PageHeader, Pill } from "@/components/ui";
import { api } from "@/lib/api";

export default async function ProjectsPage() {
  const state = await api
    .listProjects()
    .then((projects) => ({ projects, error: "" }))
    .catch((error: Error) => ({ projects: [], error: error.message }));

  return (
    <AppShell active="Projects">
      <PageHeader
        title="Projects"
        description="Organize applications, domains, secrets, services, volumes, and deployment activity by product area"
        actions={
          <Link href="/projects/new" className="flex h-10 items-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white hover:bg-slate-800">
            <Plus size={16} />
            New project
          </Link>
        }
      />

      <div className="p-4 lg:p-7">
        {state.error ? (
          <EmptyState icon={FolderKanban} title="Projects could not load" description={state.error} />
        ) : state.projects.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {state.projects.map((project) => (
              <Link key={project.slug} href={`/projects/${project.slug}`} className="rounded-lg border border-slate-200 bg-white p-5 transition hover:border-slate-300 hover:bg-slate-50">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-md bg-slate-100 text-slate-700">
                    <FolderKanban size={18} />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold">{project.name}</h2>
                    <p className="text-sm text-slate-500">{project.owner}</p>
                  </div>
                </div>
                <span className={`mt-2 size-2.5 rounded-full ${project.color}`} />
              </div>
              <p className="mt-4 text-sm text-slate-600">{project.description}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Pill tone={project.status === "healthy" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}>{project.status}</Pill>
                <Pill tone="bg-slate-100 text-slate-700">{project.environment}</Pill>
              </div>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState icon={FolderKanban} title="No projects yet" description="Create the first project to group applications and related resources." action={<Link href="/projects/new" className="rounded-md bg-slate-950 px-3 py-2 text-sm font-medium text-white">New project</Link>} />
        )}
      </div>
    </AppShell>
  );
}
