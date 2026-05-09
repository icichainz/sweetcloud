import { Tabs } from "@/components/ui";

export function AppTabs({ name, active }: { name: string; active: string }) {
  const base = `/applications/${name}`;

  return (
    <Tabs
      active={active}
      items={[
        { label: "Overview", href: base },
        { label: "Deployments", href: `${base}/deployments` },
        { label: "Environment", href: `${base}/environment` },
        { label: "Domains", href: `${base}/domains` },
        { label: "Volumes", href: `${base}/volumes` },
        { label: "Logs", href: `${base}/logs` },
        { label: "Settings", href: `${base}/settings` },
      ]}
    />
  );
}
