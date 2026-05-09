import { ArrowLeft, KeyRound } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { SecretCreateForm } from "@/components/forms-secret";
import { PageHeader } from "@/components/ui";
import { apps, projects } from "@/lib/data";

export default function NewSecretPage() {
  return (
    <AppShell active="Secrets">
      <PageHeader
        title="Add secret"
        description="Create a masked value that can be injected into app environment files during deploy"
        actions={
          <Link href="/secrets" className="flex h-10 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
            <ArrowLeft size={16} />
            Secrets
          </Link>
        }
      />

      <div className="grid gap-5 p-4 lg:grid-cols-[1fr_360px] lg:p-7">
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-md bg-violet-50 text-violet-700">
              <KeyRound size={18} />
            </div>
            <div>
              <h2 className="text-base font-semibold">Secret value</h2>
              <p className="text-sm text-slate-500">Values should be encrypted before being stored by the backend.</p>
            </div>
          </div>
          <SecretCreateForm apps={apps} projects={projects} />
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-base font-semibold">Injection preview</h2>
          <pre className="mt-4 overflow-x-auto rounded-md bg-slate-950 p-4 text-xs leading-6 text-slate-100">
{`env_file:
  - .env

# .env
DATABASE_URL=********`}
          </pre>
        </section>
      </div>
    </AppShell>
  );
}
