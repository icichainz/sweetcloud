import Link from "next/link";
import { SearchX } from "lucide-react";
import { EmptyState } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-xl">
        <EmptyState
          icon={SearchX}
          title="Page not found"
          description="The route does not exist or the resource is no longer available."
          action={<Link href="/" className="rounded-md bg-slate-950 px-3 py-2 text-sm font-medium text-white">Open dashboard</Link>}
        />
      </div>
    </main>
  );
}
