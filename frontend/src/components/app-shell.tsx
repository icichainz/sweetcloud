import Link from "next/link";
import { Layers3, LogOut, ShieldCheck } from "lucide-react";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { navItems } from "@/lib/data";

export function AppShell({
  active,
  children,
}: {
  active: string;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="grid min-h-screen lg:grid-cols-[260px_1fr]">
        <aside className="app-sidebar">
          <Link href="/" className="app-sidebar-header">
            <div className="flex size-9 items-center justify-center rounded-lg bg-slate-950 text-white">
              <Layers3 size={18} />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-wide">SweetCloud</p>
              <p className="text-xs text-slate-500">single-node controller</p>
            </div>
          </Link>

          <div className="app-sidebar-scroll">
            <nav className="space-y-1 px-3 py-4">
              {navItems.map((item) => {
                const selected = item.label === active;

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`nav-link ${selected ? "nav-link-active" : ""}`}
                  >
                    <item.icon size={17} />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="mx-5 border-t border-slate-200 py-5">
              <div className="flex items-center gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-emerald-50 text-emerald-700">
                  <ShieldCheck size={18} />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">Caddy proxy</p>
                  <p className="truncate text-xs text-slate-500">TLS automation active</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mx-3 shrink-0 space-y-1 border-t border-slate-200 py-4">
            <ThemeSwitcher />
            <Link href="/logout" className="nav-link">
              <LogOut size={17} />
              <span className="truncate">Logout</span>
            </Link>
          </div>
        </aside>

        <section className="min-w-0">{children}</section>
      </div>
    </main>
  );
}
