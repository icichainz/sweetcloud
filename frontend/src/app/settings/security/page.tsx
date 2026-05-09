import { ArrowLeft, LockKeyhole, Shield } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { SecuritySettingsForm } from "@/components/forms-settings";
import { PageHeader, Pill } from "@/components/ui";

export default function SecuritySettingsPage() {
  return (
    <AppShell active="Settings">
      <PageHeader
        title="Security"
        description="Control dashboard access, Docker socket exposure, and secret handling defaults"
        actions={
          <Link href="/settings" className="flex h-10 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
            <ArrowLeft size={16} />
            Settings
          </Link>
        }
      />
      <div className="grid gap-5 p-4 lg:grid-cols-[1fr_340px] lg:p-7">
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-md bg-emerald-50 text-emerald-700">
              <Shield size={18} />
            </div>
            <div>
              <h2 className="text-base font-semibold">Access controls</h2>
              <p className="text-sm text-slate-500">Keep the MVP admin-only until user management exists.</p>
            </div>
          </div>
          <SecuritySettingsForm />
        </section>
        <aside className="space-y-5">
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <LockKeyhole size={18} className="text-amber-700" />
              <div>
                <h2 className="text-base font-semibold">Docker socket</h2>
                <p className="text-sm text-slate-500">Treat mounted socket access as host-admin access.</p>
              </div>
            </div>
            <div className="mt-4">
              <Pill tone="bg-amber-50 text-amber-700">high privilege</Pill>
            </div>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
