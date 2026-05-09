import type { LucideIcon } from "lucide-react";
import { AlertTriangle, SquareTerminal } from "lucide-react";
import Link from "next/link";
import { apps as fallbackApps } from "@/lib/data";
import type { Application } from "@/lib/types";

type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";
type AlertTone = "info" | "success" | "warning" | "danger";

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function Pill({ children, tone }: { children: React.ReactNode; tone: string }) {
  return (
    <span className={`inline-flex h-7 items-center rounded-full px-2.5 text-xs font-medium ${tone}`}>
      {children}
    </span>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions?: React.ReactNode;
}) {
  return (
    <header className="surface flex min-h-16 flex-col gap-3 rounded-none border-x-0 border-t-0 px-4 py-3 sm:flex-row sm:items-center sm:justify-between lg:px-7">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        <p className="text-sm text-slate-500">{description}</p>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

export function MetricCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  tone: string;
}) {
  return (
    <div className="surface rounded-lg p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <Icon className={tone} size={18} />
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight">{value}</p>
    </div>
  );
}

export function ApplicationTable({
  dense = false,
  rows = fallbackApps as Application[],
}: {
  dense?: boolean;
  rows?: Application[];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[820px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-5 py-3 font-semibold">App</th>
            <th className="px-5 py-3 font-semibold">Image</th>
            <th className="px-5 py-3 font-semibold">Port</th>
            <th className="px-5 py-3 font-semibold">Runtime</th>
            <th className="px-5 py-3 font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.slice(0, dense ? 3 : rows.length).map((app) => (
            <tr key={app.name}>
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className={`size-2.5 rounded-full ${app.color}`} />
                  <div>
                    <Link href={`/applications/${app.name}`} className="font-medium hover:text-teal-700">
                      {app.name}
                    </Link>
                    <p className="text-xs text-slate-500">{app.domain}</p>
                  </div>
                </div>
              </td>
              <td className="px-5 py-4 font-mono text-xs text-slate-600">{app.image}</td>
              <td className="px-5 py-4 text-slate-600">{app.port}</td>
              <td className="px-5 py-4">
                <div className="flex flex-wrap gap-2">
                  <Pill
                    tone={
                      app.status === "running"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }
                  >
                    {app.status}
                  </Pill>
                  <Pill tone="bg-slate-100 text-slate-700">{app.cpu} CPU</Pill>
                  <Pill tone="bg-slate-100 text-slate-700">{app.memory}</Pill>
                </div>
              </td>
              <td className="px-5 py-4">
                <div className="flex items-center gap-1">
                  <Link
                    href={`/applications/${app.name}/logs`}
                    title="Open logs"
                    aria-label={`Open logs for ${app.name}`}
                    className="icon-button"
                  >
                    <SquareTerminal size={15} />
                  </Link>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Tabs({
  items,
  active,
}: {
  items: Array<{ label: string; href: string }>;
  active: string;
}) {
  return (
    <div className="surface rounded-none border-x-0 border-t-0 px-4 lg:px-7">
      <nav className="flex gap-1 overflow-x-auto">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`border-b-2 px-3 py-3 text-sm font-medium ${
              item.label === active
                ? "border-slate-950 text-slate-950"
                : "border-transparent text-slate-500 hover:text-slate-950"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="surface rounded-lg border-dashed border-slate-300 p-8 text-center">
      <div className="mx-auto flex size-11 items-center justify-center rounded-md bg-slate-100 text-slate-600">
        <Icon size={20} />
      </div>
      <h2 className="mt-4 text-base font-semibold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">{description}</p>
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function ConfirmPanel({
  title,
  description,
  actionLabel,
}: {
  title: string;
  description: string;
  actionLabel: string;
}) {
  return (
    <section className="surface rounded-lg border-rose-200 p-5">
      <div className="flex items-start gap-3">
        <div className="flex size-9 items-center justify-center rounded-md bg-rose-50 text-rose-700">
          <AlertTriangle size={17} />
        </div>
        <div>
          <h2 className="text-base font-semibold">{title}</h2>
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        </div>
      </div>
      <button
        className="mt-5 h-10 cursor-not-allowed rounded-md bg-rose-600 px-4 text-sm font-medium text-white opacity-60"
        disabled
        title="Delete support is not implemented in the backend yet"
      >
        {actionLabel}
      </button>
    </section>
  );
}

export function Button({
  children,
  className,
  variant = "secondary",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
}) {
  return (
    <button {...props} className={cn("button", `button-${variant}`, className)}>
      {children}
    </button>
  );
}

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn("field", className)} />;
}

export function Alert({
  title,
  children,
  tone = "info",
}: {
  title?: string;
  children: React.ReactNode;
  tone?: AlertTone;
}) {
  return (
    <div className={`alert alert-${tone}`} role={tone === "danger" ? "alert" : "status"}>
      {title ? <p className="text-sm font-semibold">{title}</p> : null}
      <div className={cn("text-sm", title ? "mt-1" : "")}>{children}</div>
    </div>
  );
}

export function LoadingState({ label = "Loading" }: { label?: string }) {
  return (
    <div className="surface flex min-h-40 items-center justify-center rounded-lg p-6 text-sm text-slate-500">
      <span className="loading-dot" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description,
  action,
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="surface rounded-lg border-rose-200 p-6 text-center">
      <div className="mx-auto flex size-10 items-center justify-center rounded-md bg-rose-50 text-rose-700">
        <AlertTriangle size={18} />
      </div>
      <h2 className="mt-4 text-base font-semibold">{title}</h2>
      {description ? <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">{description}</p> : null}
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function KeyValueEditor({
  rows,
}: {
  rows: Array<{ key: string; value: string; secret?: boolean }>;
}) {
  return (
    <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
      {rows.map((row) => (
        <div key={row.key} className="grid gap-3 p-3 md:grid-cols-[220px_1fr_92px] md:items-center">
          <input className="field font-mono text-xs" defaultValue={row.key} />
          <input className="field font-mono text-xs" defaultValue={row.value} type={row.secret ? "password" : "text"} />
          <Pill tone={row.secret ? "bg-violet-50 text-violet-700" : "bg-slate-100 text-slate-700"}>
            {row.secret ? "secret" : "plain"}
          </Pill>
        </div>
      ))}
    </div>
  );
}
