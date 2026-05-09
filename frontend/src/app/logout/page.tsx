"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Layers3, LogOut, ShieldAlert } from "lucide-react";
import { ThemeSwitcher } from "@/components/theme-switcher";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
const SESSION_KEY = "sweetcloud-session";

type SubmitState = "idle" | "submitting" | "success" | "error";

async function postLogout() {
  const response = await fetch(`${API_URL}/api/v1/auth/logout`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });

  const payload = (await response.json().catch(() => ({}))) as { message?: string; error?: string };

  if (!response.ok) {
    throw new Error(payload.error || payload.message || "Logout request failed.");
  }

  return payload;
}

export default function LogoutPage() {
  const router = useRouter();
  const [state, setState] = useState<SubmitState>("idle");
  const [message, setMessage] = useState("");
  const [clearLocalSession, setClearLocalSession] = useState(true);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("submitting");
    setMessage("");

    try {
      await postLogout();

      if (clearLocalSession) {
        localStorage.removeItem(SESSION_KEY);
      }

      setState("success");
      setMessage("Signed out. Redirecting to sign in.");
      router.push("/login");
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Unable to sign out.");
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
            <h1 className="text-lg font-semibold">Confirm logout</h1>
            <p className="text-sm text-slate-500">End the current SweetCloud admin session.</p>
          </div>
        </div>
        <div className="mt-6 rounded-md border border-slate-200">
          <ThemeSwitcher />
        </div>

        <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4">
          <div className="flex gap-3">
            <ShieldAlert size={18} className="mt-0.5 shrink-0 text-amber-700" />
            <div>
              <p className="text-sm font-medium text-amber-900">You are about to sign out.</p>
              <p className="mt-1 text-sm text-amber-800">
                Active deployment jobs will continue running on the server.
              </p>
            </div>
          </div>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <label className="flex items-start gap-3 rounded-md border border-slate-200 p-3 text-sm">
            <input
              type="checkbox"
              className="mt-1 size-4 rounded border-slate-300"
              checked={clearLocalSession}
              onChange={(event) => setClearLocalSession(event.target.checked)}
            />
            <span className="text-slate-600">
              Clear local session state and require sign in before returning to the dashboard.
            </span>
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

          <div className="grid gap-3 sm:grid-cols-2">
            <Link
              href="/"
              className="flex h-10 items-center justify-center rounded-md border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>
            <button
              className="flex h-10 items-center justify-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
              disabled={state === "submitting"}
            >
              <LogOut size={16} />
              {state === "submitting" ? "Logging out..." : "Logout"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
