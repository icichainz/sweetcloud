import { notFound } from "next/navigation";
import { Save } from "lucide-react";
import { AppTabs } from "@/components/app-tabs";
import { AppShell } from "@/components/app-shell";
import { ConfirmPanel, EmptyState, PageHeader } from "@/components/ui";
import { ApiError, api } from "@/lib/api";

export default async function AppSettingsPage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const app = await api.getApplication(decodeURIComponent(name)).catch((error: Error) => {
    if (error instanceof ApiError && error.status === 404) notFound();
    return null;
  });

  if (!app) {
    return (
      <AppShell active="Applications">
        <PageHeader title="Application settings" description="Deployment defaults, health checks, and destructive actions" />
        <div className="p-4 lg:p-7">
          <EmptyState icon={Save} title="Settings could not load" description="Check that the backend API is running and reachable." />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell active="Applications">
      <PageHeader
        title={`${app.name} settings`}
        description="Deployment defaults, health checks, and destructive actions"
        actions={
          <button
            className="flex h-10 cursor-not-allowed items-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white opacity-60"
            disabled
            title="Application settings persistence is pending backend support"
          >
            <Save size={16} />
            Save
          </button>
        }
      />
      <AppTabs name={app.name} active="Settings" />
      <div className="grid gap-5 p-4 lg:grid-cols-[1fr_360px] lg:p-7">
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-base font-semibold">Deploy settings</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="field-label">Restart policy</span>
              <select className="field" defaultValue="unless-stopped" disabled>
                <option>unless-stopped</option>
                <option>always</option>
                <option>on-failure</option>
              </select>
            </label>
            <label className="block">
              <span className="field-label">Health check path</span>
              <input className="field" defaultValue="/health" disabled />
            </label>
            <label className="block">
              <span className="field-label">Pull policy</span>
              <select className="field" defaultValue="always" disabled>
                <option>always</option>
                <option>missing</option>
              </select>
            </label>
            <label className="block">
              <span className="field-label">Rollback releases</span>
              <input className="field" defaultValue="3" disabled />
            </label>
          </div>
        </section>
        <ConfirmPanel
          title="Delete application"
          description="Remove the Compose project, Caddy labels, and optionally attached volumes."
          actionLabel="Delete app"
        />
      </div>
    </AppShell>
  );
}
