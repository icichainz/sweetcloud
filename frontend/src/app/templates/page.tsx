import { Boxes, Puzzle } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { PageHeader, Pill } from "@/components/ui";
import { templates } from "@/lib/data";

export default function TemplatesPage() {
  return (
    <AppShell active="Templates">
      <PageHeader title="Templates" description="Starter definitions for common app and service deployments" />
      <div className="grid gap-4 p-4 md:grid-cols-2 xl:grid-cols-3 lg:p-7">
        {templates.map((template) => (
          <section key={template.name} className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-md bg-slate-100 text-slate-700">
                  {template.type === "service" ? <Boxes size={18} /> : <Puzzle size={18} />}
                </div>
                <div>
                  <h2 className="text-base font-semibold">{template.name}</h2>
                  <p className="font-mono text-xs text-slate-500">{template.image}</p>
                </div>
              </div>
              <Pill tone="bg-slate-100 text-slate-700">{template.type}</Pill>
            </div>
            <div className="mt-5 flex items-center justify-between text-sm text-slate-600">
              <span>Default port</span>
              <span className="font-mono">{template.port}</span>
            </div>
            <button
              className="mt-5 h-10 w-full cursor-not-allowed rounded-md bg-slate-950 px-3 text-sm font-medium text-white opacity-60"
              disabled
              title="Template deployment is pending backend support"
            >
              Use template
            </button>
          </section>
        ))}
      </div>
    </AppShell>
  );
}
