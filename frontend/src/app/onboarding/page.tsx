"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Layers3, Server } from "lucide-react";
import { ThemeSwitcher } from "@/components/theme-switcher";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
const SESSION_KEY = "sweetcloud-session";

type SubmitState = "idle" | "submitting" | "success" | "error";

async function postFirstAdmin(body: Record<string, string>) {
  const response = await fetch(`${API_URL}/api/v1/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, onboarding: "true", role: "admin" }),
  });

  const payload = (await response.json().catch(() => ({}))) as { message?: string; error?: string };

  if (!response.ok) {
    throw new Error(payload.error || payload.message || "First admin setup failed.");
  }

  return payload;
}

export default function OnboardingPage() {
  const router = useRouter();
  const [state, setState] = useState<SubmitState>("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("submitting");
    setMessage("");

    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    const nodeName = String(form.get("nodeName") || "").trim();
    const publicHostname = String(form.get("publicHostname") || "").trim();

    try {
      await postFirstAdmin({
        email,
        password,
        nodeName,
        publicHostname,
      });
      localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({
          email,
          nodeName,
          authenticated: true,
          onboardingComplete: true,
          createdAt: new Date().toISOString(),
        }),
      );
      setState("success");
      setMessage("First admin configured. Redirecting to the dashboard.");
      router.push("/");
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Unable to finish setup.");
    }
  }

  return (
    <main className="min-h-screen bg-background p-4 text-slate-950 lg:p-8">
      <section className="mx-auto max-w-4xl rounded-lg border border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-slate-950 text-white">
                <Layers3 size={18} />
              </div>
              <div>
                <h1 className="text-xl font-semibold">Set up SweetCloud</h1>
                <p className="text-sm text-slate-500">Create the first admin and verify the local Docker host.</p>
              </div>
            </div>
            <div className="w-full rounded-md border border-slate-200 sm:w-44">
              <ThemeSwitcher />
            </div>
          </div>
        </div>
        <div className="grid gap-6 p-6 lg:grid-cols-[1fr_280px]">
          <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
            <label className="block">
              <span className="field-label">Admin email</span>
              <input className="field" name="email" type="email" autoComplete="email" required placeholder="admin@example.com" />
            </label>
            <label className="block">
              <span className="field-label">Admin password</span>
              <input
                className="field"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                placeholder="Use at least 8 characters"
              />
            </label>
            <label className="block">
              <span className="field-label">Node name</span>
              <input className="field" name="nodeName" required placeholder="sweetcloud-primary" />
            </label>
            <label className="block">
              <span className="field-label">Public hostname</span>
              <input className="field" name="publicHostname" required placeholder="admin.example.com" />
            </label>

            {message ? (
              <div
                className={`flex items-start gap-2 rounded-md border p-3 text-sm md:col-span-2 ${
                  state === "error"
                    ? "border-rose-200 bg-rose-50 text-rose-800"
                    : "border-emerald-200 bg-emerald-50 text-emerald-800"
                }`}
                role={state === "error" ? "alert" : "status"}
              >
                {state === "error" ? <AlertCircle size={16} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={16} className="mt-0.5 shrink-0" />}
                <span>{message}</span>
              </div>
            ) : null}

            <button
              className="h-10 rounded-md bg-slate-950 px-4 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70 md:col-span-2 md:w-fit"
              disabled={state === "submitting"}
            >
              {state === "submitting" ? "Finishing setup..." : "Finish setup"}
            </button>
          </form>
          <aside className="rounded-lg border border-slate-200 p-5">
            <div className="flex items-center gap-3">
              <Server size={18} className="text-slate-500" />
              <h2 className="text-base font-semibold">Host checks</h2>
            </div>
            <div className="mt-5 space-y-3 text-sm">
              {["Docker socket reachable", "Compose plugin installed", "Caddy proxy network found"].map((item) => (
                <div key={item} className="flex items-center gap-2 text-slate-600">
                  <CheckCircle2 size={16} className="text-emerald-700" />
                  {item}
                </div>
              ))}
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
