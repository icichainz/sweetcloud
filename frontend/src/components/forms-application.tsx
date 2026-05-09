"use client";

import { AlertCircle, Play } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { parseEnvBlock } from "@/lib/api";
import type { Project } from "@/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

type SubmitState = "idle" | "submitting" | "error";

export function ApplicationCreateForm({ projects }: { projects: Project[] }) {
  const router = useRouter();
  const [state, setState] = useState<SubmitState>("idle");
  const [message, setMessage] = useState("");

  async function submitApplication(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("submitting");
    setMessage("");

    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();

    try {
      const response = await fetch(`${API_URL}/api/v1/applications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          image: String(form.get("image") || "").trim(),
          project: String(form.get("project") || ""),
          domain: String(form.get("domain") || "").trim(),
          port: String(form.get("port") || "").trim(),
          env: parseEnvBlock(String(form.get("environment") || "")),
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        application?: { name: string };
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error || `Application creation failed with ${response.status}`);
      }

      router.push(`/applications/${encodeURIComponent(payload.application?.name || name)}`);
      router.refresh();
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Application creation failed.");
    }
  }

  return (
    <form onSubmit={submitApplication} className="grid gap-4 md:grid-cols-2">
      <label className="block">
        <span className="field-label">Name</span>
        <input className="field" name="name" placeholder="billing-api" required />
      </label>
      <label className="block">
        <span className="field-label">Image</span>
        <input className="field font-mono text-xs" name="image" placeholder="ghcr.io/company/billing-api:latest" required />
      </label>
      <label className="block">
        <span className="field-label">Project</span>
        <select className="field" name="project" defaultValue={projects[0]?.slug ?? ""} required>
          {projects.map((project) => (
            <option key={project.slug} value={project.slug}>
              {project.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="field-label">Domain</span>
        <input className="field" name="domain" placeholder="billing.example.com" />
      </label>
      <label className="block">
        <span className="field-label">Internal port</span>
        <input className="field" name="port" placeholder="3000" />
      </label>
      <label className="block">
        <span className="field-label">Restart policy</span>
        <select className="field" defaultValue="unless-stopped" disabled title="Restart policy persistence is not implemented yet">
          <option>unless-stopped</option>
          <option>always</option>
          <option>on-failure</option>
          <option>no</option>
        </select>
      </label>
      <label className="block">
        <span className="field-label">Health path</span>
        <input className="field" defaultValue="/health" disabled title="Health checks are not implemented yet" />
      </label>
      <label className="block md:col-span-2">
        <span className="field-label">Environment</span>
        <textarea className="field min-h-32 resize-none font-mono text-xs leading-5" name="environment" placeholder={"NODE_ENV=production\nDATABASE_URL=${DATABASE_URL}"} />
      </label>

      {message ? (
        <div className="md:col-span-2">
          <div className="alert alert-danger">
            <div className="flex gap-2">
              <AlertCircle className="mt-0.5 shrink-0" size={16} />
              <p>{message}</p>
            </div>
          </div>
        </div>
      ) : null}

      <div className="md:col-span-2">
        <button
          className="flex h-10 items-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
          disabled={state === "submitting"}
        >
          <Play size={16} />
          {state === "submitting" ? "Creating..." : "Create app"}
        </button>
      </div>
    </form>
  );
}
