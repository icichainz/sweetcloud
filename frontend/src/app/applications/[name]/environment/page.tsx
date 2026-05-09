import { notFound } from "next/navigation";
import { ArrowLeft, Plus, Save } from "lucide-react";
import Link from "next/link";
import { AppTabs } from "@/components/app-tabs";
import { AppShell } from "@/components/app-shell";
import { EmptyState, KeyValueEditor, PageHeader } from "@/components/ui";
import { ApiError, api } from "@/lib/api";

export default async function AppEnvironmentPage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const app = await api.getApplication(decodeURIComponent(name)).catch((error: Error) => {
    if (error instanceof ApiError && error.status === 404) notFound();
    return null;
  });

  if (!app) {
    return (
      <AppShell active="Applications">
        <PageHeader title="Application environment" description="Edit runtime variables and masked secret references for this app" />
        <div className="p-4 lg:p-7">
          <EmptyState icon={Plus} title="Environment could not load" description="Check that the backend API is running and reachable." />
        </div>
      </AppShell>
    );
  }

  const rows = Object.entries(app.env ?? {}).map(([key, value]) => ({ key, value, secret: /secret|token|password|key/i.test(key) }));

  return (
    <AppShell active="Applications">
      <PageHeader
        title={`${app.name} environment`}
        description="Edit runtime variables and masked secret references for this app"
        actions={
          <>
            <Link href={`/applications/${app.name}`} className="flex h-10 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
              <ArrowLeft size={16} />
              App
            </Link>
            <button
              className="flex h-10 cursor-not-allowed items-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white opacity-60"
              disabled
              title="Environment editing is pending backend support"
            >
              <Save size={16} />
              Save
            </button>
          </>
        }
      />
      <AppTabs name={app.name} active="Environment" />
      <div className="space-y-5 p-4 lg:p-7">
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold">Variables</h2>
              <p className="text-sm text-slate-500">The backend will write these to the app-scoped `.env` file during deployment.</p>
            </div>
            <button
              className="flex h-9 cursor-not-allowed items-center gap-2 rounded-md border border-slate-200 px-3 text-sm font-medium text-slate-700 opacity-60"
              disabled
              title="Secret creation is pending backend support"
            >
              <Plus size={15} />
              Add
            </button>
          </div>
          <KeyValueEditor rows={rows.length ? rows : [{ key: "NODE_ENV", value: "production" }]} />
        </section>
      </div>
    </AppShell>
  );
}
