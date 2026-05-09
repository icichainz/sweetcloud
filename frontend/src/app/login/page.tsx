"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Layers3, LogIn } from "lucide-react";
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
    throw new Error(payload.error || payload.message || "Authentication request failed.");
  }

  return payload;
}

export default function LoginPage() {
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

    try {
      await postAuth("/api/v1/auth/login", { email, password });
      localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({
          email,
          authenticated: true,
          createdAt: new Date().toISOString(),
        }),
      );
      setState("success");
      setMessage("Signed in. Redirecting to the dashboard.");
      router.push("/");
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Unable to sign in.");
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4 text-slate-950">
      <section className="w-full max-w-sm rounded-lg border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-slate-950 text-white">
            <Layers3 size={18} />
          </div>
          <div>
            <h1 className="text-lg font-semibold">SweetCloud</h1>
            <p className="text-sm text-slate-500">Admin sign in</p>
          </div>
        </div>
        <div className="mt-6 rounded-md border border-slate-200">
          <ThemeSwitcher />
        </div>
        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block">
            <span className="field-label">Email</span>
            <input className="field" name="email" type="email" autoComplete="email" required placeholder="admin@example.com" />
          </label>
          <label className="block">
            <span className="field-label">Password</span>
            <input
              className="field"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              placeholder="Enter your password"
            />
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
            <LogIn size={16} />
            {state === "submitting" ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </section>
    </main>
  );
}
