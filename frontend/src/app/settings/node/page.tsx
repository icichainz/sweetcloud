import { ArrowLeft, Server } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { NodeSettingsForm } from "@/components/forms-settings";
import { PageHeader } from "@/components/ui";

export default function NodeSettingsPage() {
  return (
    <AppShell active="Settings">
      <PageHeader
        title="Node settings"
        description="Configure the local Docker host and generated project layout"
        actions={
          <Link href="/settings" className="flex h-10 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
            <ArrowLeft size={16} />
            Settings
          </Link>
        }
      />
      <div className="p-4 lg:p-7">
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-md bg-slate-100 text-slate-700">
              <Server size={18} />
            </div>
            <div>
              <h2 className="text-base font-semibold">Host configuration</h2>
              <p className="text-sm text-slate-500">These values drive compose file generation and Docker operations.</p>
            </div>
          </div>
          <NodeSettingsForm />
        </section>
      </div>
    </AppShell>
  );
}
