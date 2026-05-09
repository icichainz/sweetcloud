import { notFound } from "next/navigation";
import Link from "next/link";
import { Boxes, Globe2, HardDrive, KeyRound, Plus, Rocket } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { ProjectTabs } from "@/components/project-tabs";
import { ApplicationTable, EmptyState, MetricCard, PageHeader, Pill } from "@/components/ui";
import { ApiError, api } from "@/lib/api";

const cards = [
  { label: "Applications", key: "apps", icon: Boxes, tone: "text-emerald-700" },
  { label: "Domains", key: "domains", icon: Globe2, tone: "text-sky-700" },
  { label: "Secrets", key: "secrets", icon: KeyRound, tone: "text-violet-700" },
  { label: "Volumes", key: "volumes", icon: HardDrive, tone: "text-orange-700" },
] as const;

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const state = await Promise.all([
    api.getProject(slug),
    api.listApplications(slug),
    api.listDomains(slug),
    api.listSecrets(slug),
    api.listVolumes(slug),
  ])
    .then(([project, projectApps, domains, secrets, volumes]) => ({
      project,
      projectApps,
      counts: { apps: projectApps.length, domains: domains.length, secrets: secrets.length, volumes: volumes.length },
      error: "",
    }))
    .catch((error: Error) => {
      if (error instanceof ApiError && error.status === 404) notFound();
      return { project: null, projectApps: [], counts: { apps: 0, domains: 0, secrets: 0, volumes: 0 }, error: error.message };
    });

  if (!state.project) {
    return (
      <AppShell active="Projects">
        <PageHeader title="Project unavailable" description="SweetCloud could not load this project from the API" />
        <div className="p-4 lg:p-7">
          <EmptyState icon={Boxes} title="Project could not load" description={state.error} />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell active="Projects">
      <PageHeader
        title={state.project.name}
        description={state.project.description}
        actions={
          <Link href="/applications/new" className="flex h-10 items-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white hover:bg-slate-800">
            <Plus size={16} />
            New app
          </Link>
        }
      />
      <ProjectTabs slug={state.project.slug} active="Overview" />

      <div className="space-y-5 p-4 lg:p-7">
        <div className="grid gap-4 md:grid-cols-4">
          {cards.map((card) => (
            <MetricCard key={card.key} label={card.label} value={String(state.counts[card.key])} icon={card.icon} tone={card.tone} />
          ))}
        </div>

        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold">Project applications</h2>
              <p className="text-sm text-slate-500">Apps scoped to this project.</p>
            </div>
            <Pill tone={state.project.status === "healthy" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}>
              {state.project.status}
            </Pill>
          </div>
          {state.projectApps.length ? (
            <ApplicationTable rows={state.projectApps} />
          ) : (
            <div className="p-5">
              <EmptyState icon={Boxes} title="No applications" description="Create an app inside this project to start deploying containers." />
            </div>
          )}
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-md bg-slate-100 text-slate-700">
              <Rocket size={17} />
            </div>
            <div>
              <h2 className="text-base font-semibold">Resource policy</h2>
              <p className="text-sm text-slate-500">Default network, registry credentials, secret scope, and backup policy can be inherited by project resources.</p>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
