import Link from "next/link";
import { ArrowLeft, FolderKanban } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { ProjectCreateForm } from "@/components/forms-project";
import { PageHeader } from "@/components/ui";

export default function NewProjectPage() {
  return (
    <AppShell active="Projects">
      <PageHeader
        title="New project"
        description="Create a resource boundary for related apps, domains, secrets, volumes, and backups"
        actions={
          <Link href="/projects" className="flex h-10 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
            <ArrowLeft size={16} />
            Projects
          </Link>
        }
      />

      <div className="grid gap-5 p-4 lg:grid-cols-[1fr_360px] lg:p-7">
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-md bg-slate-100 text-slate-700">
              <FolderKanban size={18} />
            </div>
            <div>
              <h2 className="text-base font-semibold">Project details</h2>
              <p className="text-sm text-slate-500">Projects become the main scope for resource management and API permissions.</p>
            </div>
          </div>
          <ProjectCreateForm />
        </section>
      </div>
    </AppShell>
  );
}
