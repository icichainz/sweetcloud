import { ArrowLeft, Globe2 } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { DomainCreateForm } from "@/components/forms-domain";
import { PageHeader } from "@/components/ui";
import { apps, projects } from "@/lib/data";

export default function NewDomainPage() {
  return (
    <AppShell active="Domains">
      <PageHeader
        title="Add domain"
        description="Attach a hostname to an app and generate the required Caddy Docker Proxy labels"
        actions={
          <Link href="/domains" className="flex h-10 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
            <ArrowLeft size={16} />
            Domains
          </Link>
        }
      />

      <div className="grid gap-5 p-4 lg:grid-cols-[1fr_360px] lg:p-7">
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-md bg-sky-50 text-sky-700">
              <Globe2 size={18} />
            </div>
            <div>
              <h2 className="text-base font-semibold">Route configuration</h2>
              <p className="text-sm text-slate-500">DNS should point at this SweetCloud node before TLS can issue.</p>
            </div>
          </div>
          <DomainCreateForm apps={apps} projects={projects} />
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-base font-semibold">DNS target</h2>
          <div className="mt-4 rounded-md border border-slate-100 p-3 text-sm">
            <p className="font-medium">A record</p>
            <p className="mt-1 font-mono text-xs text-slate-500">app.example.com → 203.0.113.10</p>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
