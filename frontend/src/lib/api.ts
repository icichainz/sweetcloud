import type {
  ActivityEvent,
  Application,
  BackupJob,
  CreateApplicationInput,
  CreateProjectInput,
  DeployApplicationResult,
  Deployment,
  Domain,
  Project,
  Registry,
  Secret,
  Service,
  Volume,
} from "@/lib/types";

const API_URL =
  typeof window === "undefined"
    ? process.env.SWEETCLOUD_API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"
    : process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type ApiEnvelope<T> = T & { error?: string };

const colors = ["bg-emerald-500", "bg-sky-500", "bg-violet-500", "bg-amber-500", "bg-rose-500"];

function colorFor(value: string) {
  const total = [...value].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return colors[total % colors.length];
}

function normalizeProject(project: Omit<Project, "color"> & Partial<Pick<Project, "color">>): Project {
  return {
    ...project,
    status: project.status || "unknown",
    budget: project.budget || "untracked",
    color: project.color || colorFor(project.slug),
  };
}

function normalizeApplication(app: Omit<Application, "color"> & Partial<Pick<Application, "color">>): Application {
  return {
    ...app,
    domain: app.domain || "internal",
    port: app.port || "-",
    status: app.status || "created",
    health: app.health || "unknown",
    updated: app.updated || "just now",
    cpu: app.cpu || "0%",
    memory: app.memory || "0 MB",
    replicas: app.replicas || "0/1",
    color: app.color || colorFor(app.name),
  };
}

function normalizeDeployment(deployment: Deployment): Deployment {
  return {
    ...deployment,
    state: deployment.state || "unknown",
    duration: deployment.duration || "-",
    time: deployment.time || "-",
  };
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  const payload = (await response.json().catch(() => ({}))) as ApiEnvelope<T>;

  if (!response.ok) {
    throw new ApiError(payload.error || `API request failed with ${response.status}`, response.status);
  }

  return payload as T;
}

function query(params: Record<string, string | undefined>) {
  const values = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) values.set(key, value);
  });
  const encoded = values.toString();
  return encoded ? `?${encoded}` : "";
}

export const api = {
  async listProjects() {
    const payload = await request<{ projects: Project[] }>("/api/v1/projects");
    return payload.projects.map(normalizeProject);
  },

  async getProject(slug: string) {
    const payload = await request<{ project: Project }>(`/api/v1/projects/${encodeURIComponent(slug)}`);
    return normalizeProject(payload.project);
  },

  async createProject(input: CreateProjectInput) {
    const payload = await request<{ project: Project }>("/api/v1/projects", {
      method: "POST",
      body: JSON.stringify(input),
    });
    return normalizeProject(payload.project);
  },

  async listApplications(project?: string) {
    const payload = await request<{ applications: Application[] }>(`/api/v1/applications${query({ project })}`);
    return payload.applications.map(normalizeApplication);
  },

  async getApplication(name: string) {
    const payload = await request<{ application: Application }>(`/api/v1/applications/${encodeURIComponent(name)}`);
    return normalizeApplication(payload.application);
  },

  async createApplication(input: CreateApplicationInput) {
    const payload = await request<{ application: Application }>("/api/v1/applications", {
      method: "POST",
      body: JSON.stringify(input),
    });
    return normalizeApplication(payload.application);
  },

  async deployApplication(name: string, pull = true) {
    const payload = await request<{ result: DeployApplicationResult }>(`/api/v1/applications/${encodeURIComponent(name)}/deploy`, {
      method: "POST",
      body: JSON.stringify({ pull }),
    });
    return payload.result;
  },

  async getApplicationLogs(name: string, tail = 500) {
    const payload = await request<{ logs: string }>(`/api/v1/applications/${encodeURIComponent(name)}/logs${query({ tail: String(tail) })}`);
    return payload.logs;
  },

  async listDeployments(project?: string) {
    const payload = await request<{ deployments: Deployment[] }>(`/api/v1/deployments${query({ project })}`);
    return payload.deployments.map(normalizeDeployment);
  },

  async getDeployment(id: string) {
    const payload = await request<{ deployment: Deployment }>(`/api/v1/deployments/${encodeURIComponent(id)}`);
    return normalizeDeployment(payload.deployment);
  },

  async listDomains(project?: string) {
    const payload = await request<{ domains: Domain[] }>(`/api/v1/domains${query({ project })}`);
    return payload.domains;
  },

  async listSecrets(project?: string) {
    const payload = await request<{ secrets: Secret[] }>(`/api/v1/secrets${query({ project })}`);
    return payload.secrets;
  },

  async listVolumes(project?: string) {
    const payload = await request<{ volumes: Volume[] }>(`/api/v1/volumes${query({ project })}`);
    return payload.volumes;
  },

  async listServices(project?: string) {
    const payload = await request<{ services: Service[] }>(`/api/v1/services${query({ project })}`);
    return payload.services;
  },

  async listRegistries() {
    const payload = await request<{ registries: Registry[] }>("/api/v1/registries");
    return payload.registries;
  },

  async listBackups(project?: string) {
    const payload = await request<{ backups: BackupJob[] }>(`/api/v1/backups${query({ project })}`);
    return payload.backups;
  },

  async listActivity(project?: string) {
    const payload = await request<{ activity: ActivityEvent[] }>(`/api/v1/activity${query({ project })}`);
    return payload.activity;
  },
};

export function parseEnvBlock(value: string) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .reduce<Record<string, string>>((env, line) => {
      const index = line.indexOf("=");
      if (index > 0) {
        env[line.slice(0, index).trim()] = line.slice(index + 1).trim();
      }
      return env;
    }, {});
}
