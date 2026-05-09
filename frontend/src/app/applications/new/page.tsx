import { ArrowLeft, Boxes, FolderPlus } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { ApplicationCreateForm } from "@/components/forms-application";
import { EmptyState, PageHeader, Pill } from "@/components/ui";
import { api } from "@/lib/api";

export default async function NewApplicationPage() {
  const state = await api
    .listProjects()
    .then((projects) => ({ projects, error: "" }))
    .catch((error: Error) => ({ projects: [], error: error.message }));

  return (
    <AppShell active="Applications">
      <PageHeader
        title="New application"
        description="Create an image-based deployment and generate the Docker Compose service definition"
        actions={
          <Link href="/applications" className="flex h-10 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
            <ArrowLeft size={16} />
            Applications
          </Link>
        }
      />

      <div className="grid gap-5 p-4 lg:grid-cols-[1fr_380px] lg:p-7">
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-md bg-slate-100 text-slate-700">
              <Boxes size={18} />
            </div>
            <div>
              <h2 className="text-base font-semibold">Application details</h2>
              <p className="text-sm text-slate-500">The Go API will persist this as the desired state.</p>
            </div>
          </div>

          {state.error ? (
            <EmptyState icon={Boxes} title="Projects could not load" description={state.error} />
          ) : state.projects.length === 0 ? (
            <EmptyState
              icon={FolderPlus}
              title="Create a project first"
              description="Applications must belong to a project so resources can be grouped and filtered."
              action={<Link href="/projects/new" className="rounded-md bg-slate-950 px-3 py-2 text-sm font-medium text-white">New project</Link>}
            />
          ) : (
            <ApplicationCreateForm projects={state.projects} />
          )}
        </section>

        <aside className="space-y-5">
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Compose preview</h2>
              <Pill tone="bg-slate-100 text-slate-700">generated</Pill>
            </div>
            <pre className="mt-4 overflow-x-auto rounded-md bg-slate-950 p-4 text-xs leading-6 text-slate-100">
{`services:
  billing-api:
    image: ghcr.io/company/billing-api:latest
    restart: unless-stopped
    env_file:
      - .env
    labels:
      caddy: billing.example.com
      caddy.reverse_proxy: "{{upstreams 3000}}"`}
            </pre>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
