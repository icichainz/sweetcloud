"use client";

import { Play, Save } from "lucide-react";
import { useState } from "react";

type SettingsGroup = {
  title: string;
  description: string;
  fields: string[][];
};

type Feedback = {
  tone: "success" | "error";
  text: string;
} | null;

function FeedbackMessage({ feedback }: { feedback: Feedback }) {
  if (!feedback) {
    return null;
  }

  const tone =
    feedback.tone === "success"
      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
      : "border-rose-200 bg-rose-50 text-rose-700";

  return <p className={`rounded-md border px-3 py-2 text-sm ${tone}`}>{feedback.text}</p>;
}

export function SettingsOverviewForm({ groups }: { groups: SettingsGroup[] }) {
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  function submitSettings(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      setFeedback({
        tone: "success",
        text: "Settings staged locally. Backend persistence endpoint is not available yet.",
      });
    }, 350);
  }

  return (
    <form className="space-y-5" onSubmit={submitSettings}>
      {groups.map((group) => (
        <section key={group.title} className="rounded-lg border border-slate-200 bg-white p-5">
          <div className="mb-5">
            <h2 className="text-base font-semibold">{group.title}</h2>
            <p className="text-sm text-slate-500">{group.description}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {group.fields.map(([label, value]) => (
              <label key={label} className="block">
                <span className="field-label">{label}</span>
                <input className="field" defaultValue={value} />
              </label>
            ))}
          </div>
        </section>
      ))}

      <div className="flex flex-wrap items-center gap-3">
        <button
          className="flex h-10 items-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
          disabled={submitting}
        >
          <Save size={16} />
          {submitting ? "Saving..." : "Save changes"}
        </button>
        <FeedbackMessage feedback={feedback} />
      </div>
    </form>
  );
}

export function NodeSettingsForm() {
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  function submitNodeSettings(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      setFeedback({
        tone: "success",
        text: "Node settings staged locally. Backend settings persistence is still TODO.",
      });
    }, 350);
  }

  return (
    <form className="grid gap-4 md:grid-cols-2" onSubmit={submitNodeSettings}>
      <label className="block">
        <span className="field-label">Node name</span>
        <input className="field" defaultValue="sweetcloud-primary" />
      </label>
      <label className="block">
        <span className="field-label">Docker socket</span>
        <input className="field" defaultValue="/var/run/docker.sock" />
      </label>
      <label className="block">
        <span className="field-label">Apps directory</span>
        <input className="field" defaultValue="/var/lib/sweetcloud/apps" />
      </label>
      <label className="block">
        <span className="field-label">Default network</span>
        <input className="field" defaultValue="sweetcloud_apps" />
      </label>
      <div className="flex flex-wrap items-center gap-3 md:col-span-2">
        <button
          className="flex h-10 items-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
          disabled={submitting}
        >
          <Save size={16} />
          {submitting ? "Saving..." : "Save node settings"}
        </button>
        <FeedbackMessage feedback={feedback} />
      </div>
    </form>
  );
}

export function SecuritySettingsForm() {
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  function submitSecuritySettings(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      setFeedback({
        tone: "success",
        text: "Security settings staged locally. Backend settings persistence is still TODO.",
      });
    }, 350);
  }

  return (
    <form className="grid gap-4 md:grid-cols-2" onSubmit={submitSecuritySettings}>
      <label className="block">
        <span className="field-label">Auth mode</span>
        <select className="field" defaultValue="admin-password">
          <option>admin-password</option>
          <option>oauth-proxy</option>
          <option>disabled-local-only</option>
        </select>
      </label>
      <label className="block">
        <span className="field-label">Session timeout</span>
        <input className="field" placeholder="8 hours" defaultValue="8 hours" />
      </label>
      <label className="block">
        <span className="field-label">Allowed CIDR</span>
        <input className="field" placeholder="10.0.0.0/8" defaultValue="10.0.0.0/8" />
      </label>
      <label className="block">
        <span className="field-label">Secret encryption</span>
        <select className="field" defaultValue="enabled">
          <option>enabled</option>
          <option>disabled</option>
        </select>
      </label>
      <div className="flex flex-wrap items-center gap-3 md:col-span-2">
        <button
          className="flex h-10 items-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
          disabled={submitting}
        >
          <Save size={16} />
          {submitting ? "Saving..." : "Save security settings"}
        </button>
        <FeedbackMessage feedback={feedback} />
      </div>
    </form>
  );
}

export function ManualBackupForm() {
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  function runBackup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      setFeedback({
        tone: "error",
        text: "Manual backup API is not available yet. Add a backend job endpoint before enabling this action.",
      });
    }, 350);
  }

  return (
    <form className="mt-5 space-y-3" onSubmit={runBackup}>
      <button
        className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-slate-950 px-3 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
        disabled={submitting}
      >
        <Play size={16} />
        {submitting ? "Starting..." : "Run backup now"}
      </button>
      <FeedbackMessage feedback={feedback} />
    </form>
  );
}
