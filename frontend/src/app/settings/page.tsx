import { Server, Shield, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { SettingsOverviewForm } from "@/components/forms-settings";
import { PageHeader, Pill } from "@/components/ui";
import { settingsGroups } from "@/lib/data";

export default function SettingsPage() {
  return (
    <AppShell active="Settings">
      <PageHeader
        title="Settings"
        description="Configure host defaults, deployment behavior, backups, and controller access"
      />

      <div className="grid gap-5 p-4 lg:grid-cols-[1fr_340px] lg:p-7">
        <SettingsOverviewForm groups={settingsGroups} />

        <aside className="space-y-5">
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-base font-semibold">Settings areas</h2>
            <div className="mt-4 grid gap-2">
              {[
                ["Node settings", "/settings/node"],
                ["Backups", "/settings/backups"],
                ["Security", "/settings/security"],
              ].map(([label, href]) => (
                <Link key={href} href={href} className="rounded-md border border-slate-100 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                  {label}
                </Link>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-md bg-slate-100 text-slate-700">
                <Server size={17} />
              </div>
              <div>
                <h2 className="text-base font-semibold">Controller</h2>
                <p className="text-sm text-slate-500">v0.1 local mode</p>
              </div>
            </div>
            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-600">Docker socket</p>
                <Pill tone="bg-amber-50 text-amber-700">mounted</Pill>
              </div>
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-600">Auth mode</p>
                <Pill tone="bg-slate-100 text-slate-700">admin</Pill>
              </div>
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <Shield size={17} className="text-emerald-700" />
              <p className="text-sm font-medium">Restrict dashboard access before exposing it publicly.</p>
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <SlidersHorizontal size={17} className="text-slate-500" />
              <p className="text-sm font-medium">Feature flags for Git deploys and backups can live here next.</p>
            </div>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
