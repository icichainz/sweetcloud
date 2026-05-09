"use client";

import { AlertCircle, Play, RotateCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

type Variant = "primary" | "secondary";

export function DeployApplicationButton({
  name,
  label = "Deploy",
  variant = "secondary",
  fullWidth = false,
}: {
  name: string;
  label?: string;
  variant?: Variant;
  fullWidth?: boolean;
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const Icon = label.toLowerCase().includes("redeploy") ? RotateCw : Play;

  async function deploy() {
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/v1/applications/${encodeURIComponent(name)}/deploy`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pull: true }),
      });
      const payload = (await response.json().catch(() => ({}))) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error || `Deployment failed with ${response.status}`);
      }

      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Deployment failed.");
    } finally {
      setSubmitting(false);
    }
  }

  const className =
    variant === "primary"
      ? "flex h-10 items-center justify-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
      : "flex h-10 items-center justify-center gap-2 rounded-md border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-70";

  return (
    <div className={fullWidth ? "w-full" : ""}>
      <button type="button" onClick={deploy} disabled={submitting} className={`${className} ${fullWidth ? "w-full" : ""}`}>
        <Icon size={16} />
        {submitting ? "Deploying..." : label}
      </button>
      {error ? (
        <div className="mt-2 flex gap-2 rounded-md border border-rose-200 bg-rose-50 p-2 text-xs text-rose-700" role="alert">
          <AlertCircle className="mt-0.5 shrink-0" size={14} />
          <p>{error}</p>
        </div>
      ) : null}
    </div>
  );
}
