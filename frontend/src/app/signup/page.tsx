"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Layers3, UserPlus } from "lucide-react";
import { ThemeSwitcher } from "@/components/theme-switcher";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
const SESSION_KEY = "sweetcloud-session";

type SubmitState = "idle" | "submitting" | "success" | "error";

async function postAuth(path: string, body: Record<string, string>) {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const payload = (await response.json().catch(() => ({}))) as { message?: string; error?: string };

  if (!response.ok) {
    throw new Error(payload.error || payload.message || "Account creation failed.");
  }

  return payload;
}

export default function SignupPage() {
  const router = useRouter();
  const [state, setState] = useState<SubmitState>("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("submitting");
    setMessage("");

    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const workspace = String(form.get("workspace") || "").trim();
    const password = String(form.get("password") || "");
    const setupToken = String(form.get("setupToken") || "").trim();

    try {
      await postAuth("/api/v1/auth/signup", {
        name,
        email,
        workspace,
        password,
        setupToken,
      });
      localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({
          email,
          workspace,
          authenticated: true,
          createdAt: new Date().toISOString(),
        }),
      );
      setState("success");
      setMessage("Workspace account created. Redirecting to the dashboard.");
      router.push("/");
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Unable to create the account.");
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4 text-slate-950">
      <section className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-slate-950 text-white">
            <Layers3 size={18} />
          </div>
          <div>
            <h1 className="text-lg font-semibold">Create account</h1>
            <p className="text-sm text-slate-500">Set up access to a SweetCloud workspace</p>
          </div>
        </div>
        <div className="mt-6 rounded-md border border-slate-200">
          <ThemeSwitcher />
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block">
            <span className="field-label">Full name</span>
            <input className="field" name="name" autoComplete="name" required placeholder="Admin User" />
          </label>
          <label className="block">
            <span className="field-label">Email</span>
            <input className="field" name="email" type="email" autoComplete="email" required placeholder="admin@example.com" />
          </label>
          <label className="block">
            <span className="field-label">Workspace</span>
            <input className="field" name="workspace" required placeholder="Acme Cloud" />
          </label>
          <label className="block">
            <span className="field-label">Password</span>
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
            <span className="field-label">Setup token</span>
            <input className="field font-mono text-xs" name="setupToken" autoComplete="off" placeholder="setup token" />
          </label>

          {message ? (
            <div
              className={`flex items-start gap-2 rounded-md border p-3 text-sm ${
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
            className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
            disabled={state === "submitting"}
          >
            <UserPlus size={16} />
            {state === "submitting" ? "Creating..." : "Create workspace"}
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 text-sm">
          <span className="text-slate-500">Already have access?</span>
          <Link href="/login" className="font-medium text-slate-950 hover:text-teal-700">
            Sign in
          </Link>
        </div>
      </section>
    </main>
  );
}
