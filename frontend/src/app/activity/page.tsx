import { CheckCircle2, CircleAlert, Info, ScrollText } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { EmptyState, PageHeader, Pill } from "@/components/ui";
import { api } from "@/lib/api";

export default async function ActivityPage() {
  const state = await api
    .listActivity()
    .then((activity) => ({ activity, error: "" }))
    .catch((error: Error) => ({ activity: [], error: error.message }));

  return (
    <AppShell active="Activity">
      <PageHeader title="Activity" description="Audit trail for deployments, domains, secrets, backups, and runtime actions" />
      <div className="p-4 lg:p-7">
        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-4">
            <div className="flex items-center gap-3">
              <ScrollText size={18} className="text-slate-500" />
              <h2 className="text-base font-semibold">Recent events</h2>
            </div>
          </div>
          <div className="divide-y divide-slate-100">
            {state.error ? (
              <div className="p-5">
                <EmptyState icon={ScrollText} title="Activity could not load" description={state.error} />
              </div>
            ) : state.activity.length ? state.activity.map((item) => {
              const Icon = item.severity === "success" ? CheckCircle2 : item.severity === "warning" ? CircleAlert : Info;
              const tone = item.severity === "success" ? "text-emerald-700 bg-emerald-50" : item.severity === "warning" ? "text-amber-700 bg-amber-50" : "text-sky-700 bg-sky-50";
              return (
                <div key={`${item.event}-${item.time}`} className="grid gap-4 px-5 py-4 md:grid-cols-[32px_1fr_140px_90px] md:items-center">
                  <div className={`flex size-8 items-center justify-center rounded-full ${tone}`}>
                    <Icon size={16} />
                  </div>
                  <div>
                    <p className="font-medium">{item.event}</p>
                    <p className="text-sm text-slate-500">{item.target}</p>
                  </div>
                  <Pill tone="bg-slate-100 text-slate-700">{item.actor}</Pill>
                  <p className="text-sm text-slate-500">{item.time}</p>
                </div>
              );
            }) : (
              <div className="p-5">
                <EmptyState icon={ScrollText} title="No activity" description="Audit events will appear as projects and applications change." />
              </div>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
