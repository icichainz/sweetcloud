import { notFound } from "next/navigation";
import Link from "next/link";
import { Globe2, Plus } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { ProjectTabs } from "@/components/project-tabs";
import { EmptyState, PageHeader, Pill } from "@/components/ui";
import { ApiError, api } from "@/lib/api";

export default async function ProjectDomainsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const state = await Promise.all([api.getProject(slug), api.listDomains(slug)])
    .then(([project, rows]) => ({ project, rows, error: "" }))
    .catch((error: Error) => {
      if (error instanceof ApiError && error.status === 404) notFound();
      return { project: null, rows: [], error: error.message };
    });

  if (!state.project) {
    return (
      <AppShell active="Projects">
        <PageHeader title="Project domains" description="Public routes assigned to this project's applications" />
        <div className="p-4 lg:p-7">
          <EmptyState icon={Globe2} title="Domains could not load" description={state.error} />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell active="Projects">
      <PageHeader
        title={`${state.project.name} domains`}
        description="Public routes assigned to this project's applications"
        actions={
          <Link href="/domains/new" className="flex h-10 items-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white hover:bg-slate-800">
            <Plus size={16} />
            Add domain
          </Link>
        }
      />
      <ProjectTabs slug={state.project.slug} active="Domains" />
      <div className="p-4 lg:p-7">
        {state.rows.length ? (
          <section className="rounded-lg border border-slate-200 bg-white">
            <div className="divide-y divide-slate-100">
              {state.rows.map((domain) => (
                <div key={domain.host} className="grid gap-4 px-5 py-4 md:grid-cols-[1fr_170px_120px] md:items-center">
                  <div className="flex items-center gap-3">
                    <div className="flex size-9 items-center justify-center rounded-md bg-sky-50 text-sky-700">
                      <Globe2 size={17} />
                    </div>
                    <div>
                      <p className="font-medium">{domain.host}</p>
                      <p className="text-sm text-slate-500">{domain.target}</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600">{domain.app}</p>
                  <Pill tone={domain.tls === "active" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}>{domain.tls}</Pill>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <EmptyState icon={Globe2} title="No project domains" description="Attach domains to apps in this project when they need public routing." />
        )}
      </div>
    </AppShell>
  );
}
