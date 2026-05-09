"use client";

import { AlertCircle, Plus } from "lucide-react";
import { useState } from "react";

type AppOption = {
  name: string;
};

type ProjectOption = {
  slug: string;
  name: string;
};

export function SecretCreateForm({
  apps,
  projects,
}: {
  apps: AppOption[];
  projects: ProjectOption[];
}) {
  const [key, setKey] = useState("");
  const [scope, setScope] = useState("global");
  const [projectSlug, setProjectSlug] = useState(projects[0]?.slug ?? "");
  const [value, setValue] = useState("");
  const [message, setMessage] = useState("Secret creation is pending backend support.");

  function submitSecret(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("The backend exposes GET /api/v1/secrets, but does not expose POST /api/v1/secrets yet. This form is ready for that endpoint.");
  }

  return (
    <form className="space-y-4" onSubmit={submitSecret}>
      <label className="block">
        <span className="field-label">Key</span>
        <input
          className="field font-mono"
          placeholder="DATABASE_URL"
          value={key}
          onChange={(event) => setKey(event.target.value.toUpperCase())}
          required
        />
      </label>
      <label className="block">
        <span className="field-label">Scope</span>
        <select className="field" value={scope} onChange={(event) => setScope(event.target.value)}>
          <option value="global">global</option>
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
        <span className="field-label">Value</span>
        <textarea
          className="field min-h-28 resize-none font-mono text-xs leading-5"
          placeholder="Paste the secret value"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          required
        />
      </label>

      <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
        <div className="flex gap-2">
          <AlertCircle className="mt-0.5 shrink-0" size={16} />
          <p>{message}</p>
        </div>
      </div>

      <button
        className="flex h-10 cursor-not-allowed items-center gap-2 rounded-md bg-slate-300 px-4 text-sm font-medium text-slate-600"
        disabled
        aria-disabled="true"
        title="POST /api/v1/secrets is not implemented in the backend yet"
      >
        <Plus size={16} />
        Save secret
      </button>
    </form>
  );
}
