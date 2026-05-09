import { notFound } from "next/navigation";
import { ArrowLeft, Download, Search, SquareTerminal } from "lucide-react";
import Link from "next/link";
import { AppTabs } from "@/components/app-tabs";
import { AppShell } from "@/components/app-shell";
import { EmptyState, PageHeader, Pill } from "@/components/ui";
import { ApiError, api } from "@/lib/api";

export default async function ApplicationLogsPage({
  params,
}: {
  params: Promise<{ name: string }>;
}) {
  const { name } = await params;
  const decodedName = decodeURIComponent(name);
  const app = await api.getApplication(decodedName).catch((error: Error) => {
      if (error instanceof ApiError && error.status === 404) notFound();
      return null;
    });

  const logsState = app
    ? await api
        .getApplicationLogs(decodedName, 500)
        .then((logs) => ({ logs, error: "" }))
        .catch((error: Error) => ({ logs: "", error: error.message }))
    : { logs: "", error: "Check that the backend API is running and reachable." };

  if (!app) {
    return (
      <AppShell active="Applications">
        <PageHeader title="Application logs" description="Container output stream for debugging deployments and health checks" />
        <div className="p-4 lg:p-7">
          <EmptyState icon={SquareTerminal} title="Application could not load" description={logsState.error} />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell active="Applications">
      <PageHeader
            title={`${app.name} logs`}
        description="Container output stream for debugging deployments and health checks"
        actions={
          <>
            <Link href={`/applications/${app.name}`} className="flex h-10 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
              <ArrowLeft size={16} />
              App detail
            </Link>
            <button
              className="flex h-10 cursor-not-allowed items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 opacity-60"
              disabled
              title="Log export is pending backend support"
            >
              <Download size={16} />
              Export
            </button>
          </>
        }
      />
      <AppTabs name={app.name} active="Logs" />

      <div className="space-y-5 p-4 lg:p-7">
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-md bg-slate-100 text-slate-700">
                <SquareTerminal size={18} />
              </div>
              <div>
                <h2 className="text-base font-semibold">Live output</h2>
                <p className="text-sm text-slate-500">Follow mode will connect to the backend log stream.</p>
              </div>
            </div>
            <div className="flex h-10 items-center gap-2 rounded-md border border-slate-200 px-3 text-sm text-slate-500">
              <Search size={16} />
              Filter logs
            </div>
          </div>
          <pre className="mt-5 min-h-[420px] overflow-x-auto rounded-md bg-slate-950 p-4 text-xs leading-6 text-slate-100">
            {logsState.error || logsState.logs || "No log output returned for this application."}
          </pre>
        </section>

        <div className="flex flex-wrap gap-2">
          <Pill tone={logsState.error ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}>
            {logsState.error ? "log unavailable" : "connected"}
          </Pill>
          <Pill tone="bg-slate-100 text-slate-700">stdout</Pill>
          <Pill tone="bg-slate-100 text-slate-700">last 500 lines</Pill>
        </div>
      </div>
    </AppShell>
  );
}
