import { notFound } from "next/navigation";
import Link from "next/link";
import { KeyRound, Plus } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { ProjectTabs } from "@/components/project-tabs";
import { EmptyState, PageHeader, Pill } from "@/components/ui";
import { ApiError, api } from "@/lib/api";

export default async function ProjectSecretsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const state = await Promise.all([api.getProject(slug), api.listSecrets(slug)])
    .then(([project, rows]) => ({ project, rows, error: "" }))
    .catch((error: Error) => {
      if (error instanceof ApiError && error.status === 404) notFound();
      return { project: null, rows: [], error: error.message };
    });

  if (!state.project) {
    return (
      <AppShell active="Projects">
        <PageHeader title="Project secrets" description="Global and app-scoped secrets available to this project" />
        <div className="p-4 lg:p-7">
          <EmptyState icon={KeyRound} title="Secrets could not load" description={state.error} />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell active="Projects">
      <PageHeader
        title={`${state.project.name} secrets`}
        description="Global and app-scoped secrets available to this project"
        actions={
          <Link href="/secrets/new" className="flex h-10 items-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white hover:bg-slate-800">
            <Plus size={16} />
            Add secret
          </Link>
        }
      />
      <ProjectTabs slug={state.project.slug} active="Secrets" />
      <div className="p-4 lg:p-7">
        {state.rows.length ? <section className="rounded-lg border border-slate-200 bg-white">
          <div className="divide-y divide-slate-100">
            {state.rows.map((secret) => (
              <div key={`${secret.scope}-${secret.key}`} className="grid gap-4 px-5 py-4 md:grid-cols-[1fr_180px_120px] md:items-center">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-md bg-violet-50 text-violet-700">
                    <KeyRound size={17} />
                  </div>
                  <div>
                    <p className="font-mono text-sm font-medium">{secret.key}</p>
                    <p className="text-xs text-slate-500">••••••••••••</p>
                  </div>
                </div>
                <p className="text-sm text-slate-600">{secret.scope}</p>
                <Pill tone={secret.status === "synced" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-700"}>{secret.status}</Pill>
              </div>
            ))}
          </div>
        </section> : <EmptyState icon={KeyRound} title="No project secrets" description="Secrets scoped to this project will appear here." />}
      </div>
    </AppShell>
  );
}
