import { Tabs } from "@/components/ui";

export function ProjectTabs({ slug, active }: { slug: string; active: string }) {
  const base = `/projects/${slug}`;

  return (
    <Tabs
      active={active}
      items={[
        { label: "Overview", href: base },
        { label: "Applications", href: `${base}/applications` },
        { label: "Domains", href: `${base}/domains` },
        { label: "Secrets", href: `${base}/secrets` },
        { label: "Volumes", href: `${base}/volumes` },
        { label: "Activity", href: `${base}/activity` },
        { label: "Settings", href: `${base}/settings` },
      ]}
    />
  );
}
