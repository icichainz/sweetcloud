import {
  Activity,
  Archive,
  Boxes,
  Cpu,
  Database,
  FolderKanban,
  Globe2,
  HardDrive,
  History,
  KeyRound,
  LineChart,
  Network,
  PackageCheck,
  Puzzle,
  ScrollText,
  Settings,
  Server,
} from "lucide-react";

export const navItems = [
  { label: "Dashboard", href: "/", icon: LineChart },
  { label: "Projects", href: "/projects", icon: FolderKanban },
  { label: "Applications", href: "/applications", icon: Boxes },
  { label: "Deployments", href: "/deployments", icon: History },
  { label: "Domains", href: "/domains", icon: Globe2 },
  { label: "Secrets", href: "/secrets", icon: KeyRound },
  { label: "Registries", href: "/registries", icon: PackageCheck },
  { label: "Templates", href: "/templates", icon: Puzzle },
  { label: "Services", href: "/services", icon: Database },
  { label: "Volumes", href: "/volumes", icon: Server },
  { label: "Backups", href: "/backups", icon: Archive },
  { label: "Activity", href: "/activity", icon: ScrollText },
  { label: "Settings", href: "/settings", icon: Settings },
];

export const projects = [
  {
    slug: "commerce",
    name: "Commerce",
    description: "Customer-facing API, site, queue workers, and persistent data.",
    owner: "platform",
    environment: "production",
    status: "healthy",
    budget: "$420/mo",
    color: "bg-emerald-500",
  },
  {
    slug: "internal-tools",
    name: "Internal Tools",
    description: "Admin utilities, private services, and automation jobs.",
    owner: "operations",
    environment: "staging",
    status: "attention",
    budget: "$120/mo",
    color: "bg-sky-500",
  },
  {
    slug: "system",
    name: "System",
    description: "SweetCloud controller, proxy, registry cache, and shared services.",
    owner: "platform",
    environment: "system",
    status: "healthy",
    budget: "$80/mo",
    color: "bg-violet-500",
  },
];

export const apps = [
  {
    name: "api-production",
    domain: "api.sweetcloud.local",
    image: "ghcr.io/sweetcloud/api:1.8.2",
    port: "8080",
    status: "running",
    health: "healthy",
    updated: "4m ago",
    cpu: "18%",
    memory: "420 MB",
    replicas: "1/1",
    project: "commerce",
    color: "bg-emerald-500",
  },
  {
    name: "marketing-site",
    domain: "www.sweetcloud.local",
    image: "ghcr.io/sweetcloud/site:stable",
    port: "3000",
    status: "running",
    health: "healthy",
    updated: "16m ago",
    cpu: "6%",
    memory: "188 MB",
    replicas: "1/1",
    project: "commerce",
    color: "bg-sky-500",
  },
  {
    name: "worker-queue",
    domain: "internal",
    image: "ghcr.io/sweetcloud/worker:latest",
    port: "-",
    status: "restarting",
    health: "pending",
    updated: "1m ago",
    cpu: "31%",
    memory: "612 MB",
    replicas: "0/1",
    project: "commerce",
    color: "bg-amber-500",
  },
  {
    name: "postgres-main",
    domain: "internal",
    image: "postgres:16-alpine",
    port: "5432",
    status: "running",
    health: "healthy",
    updated: "2h ago",
    cpu: "11%",
    memory: "1.3 GB",
    replicas: "1/1",
    project: "commerce",
    color: "bg-violet-500",
  },
];

export function getProjectApps(slug: string) {
  return apps.filter((app) => app.project === slug);
}

export function getProjectResourceCounts(slug: string) {
  const projectApps = getProjectApps(slug);
  const appNames = new Set(projectApps.map((app) => app.name));

  return {
    apps: projectApps.length,
    domains: domains.filter((domain) => appNames.has(domain.app)).length,
    secrets: secrets.filter((secret) => secret.scope === "global" || appNames.has(secret.scope)).length,
    volumes: volumes.filter((volume) => volume.app === "system" ? slug === "system" : appNames.has(volume.app)).length,
    deployments: deploys.filter((deploy) => appNames.has(deploy.app)).length,
    services: services.filter((service) => service.project === slug).length,
  };
}

export const deploys = [
  {
    id: "dep_1042",
    app: "api-production",
    event: "Pulled image and recreated service",
    actor: "system",
    time: "14:42",
    duration: "48s",
    state: "success",
    image: "ghcr.io/sweetcloud/api:1.8.2",
  },
  {
    id: "dep_1041",
    app: "worker-queue",
    event: "Restart policy triggered after exit code 1",
    actor: "docker",
    time: "14:38",
    duration: "8s",
    state: "warning",
    image: "ghcr.io/sweetcloud/worker:latest",
  },
  {
    id: "dep_1040",
    app: "marketing-site",
    event: "Caddy labels synced and certificate checked",
    actor: "caddy",
    time: "14:12",
    duration: "12s",
    state: "success",
    image: "ghcr.io/sweetcloud/site:stable",
  },
  {
    id: "dep_1039",
    app: "postgres-main",
    event: "Volume mounted and health check passed",
    actor: "compose",
    time: "12:09",
    duration: "1m 16s",
    state: "success",
    image: "postgres:16-alpine",
  },
];

export const domains = [
  {
    host: "api.sweetcloud.local",
    app: "api-production",
    target: "api-production:8080",
    tls: "active",
    certificate: "managed by Caddy",
    updated: "4m ago",
  },
  {
    host: "www.sweetcloud.local",
    app: "marketing-site",
    target: "marketing-site:3000",
    tls: "active",
    certificate: "managed by Caddy",
    updated: "16m ago",
  },
  {
    host: "admin.sweetcloud.local",
    app: "sweetcloud-dashboard",
    target: "frontend:3000",
    tls: "pending",
    certificate: "waiting for DNS",
    updated: "31m ago",
  },
];

export const secrets = [
  { key: "DATABASE_URL", scope: "api-production", updated: "2h ago", status: "synced" },
  { key: "REGISTRY_TOKEN", scope: "global", updated: "1d ago", status: "synced" },
  { key: "SENTRY_DSN", scope: "marketing-site", updated: "3d ago", status: "unused" },
  { key: "BACKUP_ACCESS_KEY", scope: "postgres-main", updated: "5d ago", status: "synced" },
];

export const resources = [
  { label: "CPU", value: "38%", icon: Cpu, tone: "text-emerald-700" },
  { label: "Memory", value: "3.8 / 16 GB", icon: Activity, tone: "text-indigo-700" },
  { label: "Disk", value: "112 / 512 GB", icon: HardDrive, tone: "text-orange-700" },
  { label: "Network", value: "46 Mbps", icon: Network, tone: "text-sky-700" },
];

export const hostServices = [
  ["Docker Engine", "24 containers", "online"],
  ["Caddy Docker Proxy", "12 routes", "online"],
  ["Compose Network", "sweetcloud", "online"],
  ["Metadata Store", "SQLite local", "online"],
] as const;

export const settingsGroups = [
  {
    title: "Node",
    description: "Runtime settings for the current single-server controller.",
    fields: [
      ["Node name", "sweetcloud-primary"],
      ["Apps directory", "/var/lib/sweetcloud/apps"],
      ["Compose network", "sweetcloud"],
    ],
  },
  {
    title: "Deployments",
    description: "Defaults used when generating compose projects.",
    fields: [
      ["Restart policy", "unless-stopped"],
      ["Health timeout", "60 seconds"],
      ["Rollback window", "3 releases"],
    ],
  },
  {
    title: "Backups",
    description: "Volume backup behavior for stateful services.",
    fields: [
      ["Provider", "Local disk"],
      ["Schedule", "02:00 daily"],
      ["Retention", "14 days"],
    ],
  },
];

export const logLines = [
  ["14:42:18", "api-production", "Listening on 0.0.0.0:8080"],
  ["14:42:17", "api-production", "Database migrations completed"],
  ["14:42:15", "api-production", "Loaded 18 environment variables"],
  ["14:42:11", "api-production", "Container recreated from ghcr.io/sweetcloud/api:1.8.2"],
  ["14:38:04", "worker-queue", "Process exited with code 1"],
  ["14:38:02", "worker-queue", "Queue connection timeout after 30s"],
] as const;

export const backupJobs = [
  { volume: "postgres_main_data", app: "postgres-main", schedule: "02:00 daily", lastRun: "today", status: "success" },
  { volume: "api_uploads", app: "api-production", schedule: "03:30 daily", lastRun: "today", status: "success" },
  { volume: "registry_cache", app: "system", schedule: "weekly", lastRun: "2d ago", status: "pending" },
];

export const appEnvironment = [
  { key: "NODE_ENV", value: "production", scope: "api-production", secret: false },
  { key: "DATABASE_URL", value: "********", scope: "api-production", secret: true },
  { key: "REDIS_URL", value: "redis://redis-main:6379", scope: "api-production", secret: false },
  { key: "SENTRY_DSN", value: "********", scope: "marketing-site", secret: true },
];

export const volumes = [
  { name: "postgres_main_data", app: "postgres-main", mount: "/var/lib/postgresql/data", size: "18.4 GB", backup: "enabled" },
  { name: "api_uploads", app: "api-production", mount: "/app/uploads", size: "2.1 GB", backup: "enabled" },
  { name: "caddy_data", app: "system", mount: "/data", size: "84 MB", backup: "disabled" },
  { name: "registry_cache", app: "system", mount: "/cache", size: "4.8 GB", backup: "pending" },
];

export const registries = [
  { name: "GitHub Container Registry", host: "ghcr.io", auth: "token", status: "connected", updated: "1d ago" },
  { name: "Docker Hub", host: "registry-1.docker.io", auth: "password", status: "connected", updated: "4d ago" },
  { name: "Private Registry", host: "registry.internal:5000", auth: "none", status: "needs credentials", updated: "never" },
];

export const templates = [
  { name: "Node.js API", image: "node:22-alpine", port: "3000", type: "web" },
  { name: "Go service", image: "golang:1.24-alpine", port: "8080", type: "web" },
  { name: "Static site", image: "caddy:2-alpine", port: "80", type: "web" },
  { name: "Postgres", image: "postgres:16-alpine", port: "5432", type: "service" },
  { name: "Redis", image: "redis:7-alpine", port: "6379", type: "service" },
];

export const services = [
  { name: "postgres-main", kind: "Postgres", image: "postgres:16-alpine", port: "5432", status: "running", project: "commerce" },
  { name: "redis-main", kind: "Redis", image: "redis:7-alpine", port: "6379", status: "running", project: "commerce" },
  { name: "caddy", kind: "Proxy", image: "lucaslorentz/caddy-docker-proxy", port: "80/443", status: "running", project: "system" },
];

export const activity = [
  { event: "Secret DATABASE_URL updated", actor: "admin", target: "api-production", time: "15:08", severity: "info" },
  { event: "Domain api.sweetcloud.local validated", actor: "caddy", target: "domains", time: "14:51", severity: "success" },
  { event: "worker-queue restarted", actor: "docker", target: "worker-queue", time: "14:38", severity: "warning" },
  { event: "Backup api_uploads completed", actor: "scheduler", target: "backups", time: "03:31", severity: "success" },
];
