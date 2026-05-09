"use client";

import { AlertCircle, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

type SubmitState = "idle" | "submitting" | "error";

export function ProjectCreateForm() {
  const router = useRouter();
  const [state, setState] = useState<SubmitState>("idle");
  const [message, setMessage] = useState("");

  async function submitProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("submitting");
    setMessage("");

    const form = new FormData(event.currentTarget);
    const slug = String(form.get("slug") || "").trim();

    try {
      const response = await fetch(`${API_URL}/api/v1/projects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(form.get("name") || "").trim(),
          slug,
          owner: String(form.get("owner") || "").trim(),
          environment: String(form.get("environment") || ""),
          description: String(form.get("description") || "").trim(),
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        project?: { slug: string };
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error || `Project creation failed with ${response.status}`);
      }

      router.push(`/projects/${encodeURIComponent(payload.project?.slug || slug)}`);
      router.refresh();
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Project creation failed.");
    }
  }

  return (
    <form onSubmit={submitProject} className="grid gap-4 md:grid-cols-2">
      <label className="block">
        <span className="field-label">Name</span>
        <input className="field" name="name" placeholder="Commerce" required />
      </label>
      <label className="block">
        <span className="field-label">Slug</span>
        <input className="field font-mono text-xs" name="slug" placeholder="commerce" required />
      </label>
      <label className="block">
        <span className="field-label">Owner</span>
        <input className="field" name="owner" placeholder="platform" />
      </label>
      <label className="block">
        <span className="field-label">Environment</span>
        <select className="field" name="environment" defaultValue="production">
          <option>production</option>
          <option>staging</option>
          <option>development</option>
          <option>system</option>
        </select>
      </label>
      <label className="block md:col-span-2">
        <span className="field-label">Description</span>
        <textarea className="field min-h-24 resize-none" name="description" placeholder="Customer-facing app resources." />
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

      <button
        className="flex h-10 items-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70 md:col-span-2 md:w-fit"
        disabled={state === "submitting"}
      >
        <Plus size={16} />
        {state === "submitting" ? "Creating..." : "Create project"}
      </button>
    </form>
  );
}
