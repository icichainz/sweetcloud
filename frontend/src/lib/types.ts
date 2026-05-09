export type Project = {
  slug: string;
  name: string;
  description: string;
  owner: string;
  environment: string;
  status: string;
  budget: string;
  color: string;
};

export type Application = {
  name: string;
  project: string;
  domain: string;
  image: string;
  port: string;
  status: string;
  health: string;
  updated: string;
  cpu: string;
  memory: string;
  replicas: string;
  color: string;
  env?: Record<string, string>;
  created_at?: string;
};

export type Deployment = {
  id: string;
  app: string;
  project: string;
  event: string;
  actor: string;
  time: string;
  duration: string;
  state: string;
  image: string;
};

export type Domain = {
  host: string;
  app: string;
  project: string;
  target: string;
  tls: string;
  certificate: string;
  updated: string;
};

export type Secret = {
  key: string;
  scope: string;
  project: string;
  updated: string;
  status: string;
};

export type Volume = {
  name: string;
  app: string;
  project: string;
  mount: string;
  size: string;
  backup: string;
};

export type Service = {
  name: string;
  kind: string;
  project: string;
  image: string;
  port: string;
  status: string;
};

export type Registry = {
  name: string;
  host: string;
  auth: string;
  status: string;
  updated: string;
};

export type BackupJob = {
  volume: string;
  app: string;
  project: string;
  schedule: string;
  last_run: string;
  status: string;
};

export type ActivityEvent = {
  id?: number;
  event: string;
  actor: string;
  target: string;
  project: string;
  time: string;
  severity: string;
};

export type CreateProjectInput = {
  slug: string;
  name: string;
  description: string;
  owner: string;
  environment: string;
};

export type CreateApplicationInput = {
  name: string;
  project: string;
  domain: string;
  image: string;
  port: string;
  env: Record<string, string>;
};

export type DeployApplicationResult = {
  application: string;
  project: string;
  compose_file: string;
  env_file: string;
  deployment: Deployment;
  output: string;
};
