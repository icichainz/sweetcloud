"use client";

import { AlertCircle, Plus } from "lucide-react";
import { useMemo, useState } from "react";

type AppOption = {
  name: string;
  port: string;
};

type ProjectOption = {
  slug: string;
  name: string;
};

type SubmitState = "idle" | "submitting" | "success" | "error";

export function DomainCreateForm({
  apps,
  projects,
}: {
  apps: AppOption[];
  projects: ProjectOption[];
}) {
  const [host, setHost] = useState("");
  const [appName, setAppName] = useState(apps[0]?.name ?? "");
  const [projectSlug, setProjectSlug] = useState(projects[0]?.slug ?? "");
  const [targetPort, setTargetPort] = useState(apps[0]?.port === "-" ? "" : apps[0]?.port ?? "");
  const [tlsMode, setTlsMode] = useState("automatic");
  const [state, setState] = useState<SubmitState>("idle");
  const [message, setMessage] = useState("Domain creation is pending backend support.");

  const selectedApp = useMemo(() => apps.find((app) => app.name === appName), [appName, apps]);

  function updateApp(value: string) {
    const nextApp = apps.find((app) => app.name === value);
    setAppName(value);
    if (nextApp?.port && nextApp.port !== "-") {
      setTargetPort(nextApp.port);
    }
  }

  function submitDomain(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("error");
    setMessage("The backend exposes GET /api/v1/domains, but does not expose POST /api/v1/domains yet. This form is ready for that endpoint.");
  }

  return (
    <form className="grid gap-4 md:grid-cols-2" onSubmit={submitDomain}>
      <label className="block">
        <span className="field-label">Hostname</span>
        <input
          className="field"
          placeholder="app.example.com"
          value={host}
          onChange={(event) => setHost(event.target.value)}
          required
        />
      </label>
      <label className="block">
        <span className="field-label">Application</span>
        <select className="field" value={appName} onChange={(event) => updateApp(event.target.value)} required>
          {apps.map((app) => (
            <option key={app.name} value={app.name}>
              {app.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="field-label">Project</span>
        <select className="field" value={projectSlug} onChange={(event) => setProjectSlug(event.target.value)} required>
          {projects.map((project) => (
            <option key={project.slug} value={project.slug}>
              {project.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="field-label">Target port</span>
        <input
          className="field"
          inputMode="numeric"
          placeholder={selectedApp?.port && selectedApp.port !== "-" ? selectedApp.port : "3000"}
          value={targetPort}
          onChange={(event) => setTargetPort(event.target.value)}
          required
        />
      </label>
      <label className="block">
        <span className="field-label">TLS mode</span>
        <select className="field" value={tlsMode} onChange={(event) => setTlsMode(event.target.value)}>
          <option value="automatic">automatic</option>
          <option value="internal">internal</option>
          <option value="disabled">disabled</option>
        </select>
      </label>

      <div className="md:col-span-2">
        <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          <div className="flex gap-2">
            <AlertCircle className="mt-0.5 shrink-0" size={16} />
            <p>{message}</p>
          </div>
        </div>
      </div>

      <div className="md:col-span-2">
        <button
          className="flex h-10 cursor-not-allowed items-center gap-2 rounded-md bg-slate-300 px-4 text-sm font-medium text-slate-600"
          disabled
          aria-disabled="true"
          title="POST /api/v1/domains is not implemented in the backend yet"
        >
          <Plus size={16} />
          {state === "submitting" ? "Adding..." : "Add domain"}
        </button>
      </div>
    </form>
  );
}
