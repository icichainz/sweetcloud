"use client";

import { AlertTriangle, RotateCw } from "lucide-react";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4 text-slate-950">
      <section className="w-full max-w-xl rounded-lg border border-slate-200 bg-white p-6 text-center">
        <div className="mx-auto flex size-11 items-center justify-center rounded-md bg-rose-50 text-rose-700">
          <AlertTriangle size={20} />
        </div>
        <h1 className="mt-4 text-lg font-semibold">Something failed</h1>
        <p className="mt-2 text-sm text-slate-500">The dashboard could not render this view.</p>
        <button
          onClick={reset}
          className="mx-auto mt-5 flex h-10 items-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-medium text-white hover:bg-slate-800"
        >
          <RotateCw size={16} />
          Retry
        </button>
      </section>
    </main>
  );
}
