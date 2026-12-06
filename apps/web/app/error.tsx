"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error boundary:", error);
  }, [error]);

  return (
    <main className="min-h-screen bg-base-100 flex items-center justify-center px-4 py-16">
      <div className="max-w-lg text-center space-y-5 bg-base-200 border border-base-300 rounded-box p-8">
        <p className="font-accent text-2xl text-secondary">Something went wrong</p>
        <h2 className="font-heading text-3xl text-neutral">Kitchen Hiccup!</h2>
        <p className="text-sm text-neutral/80">
          We couldn&apos;t load this page cleanly right now. Please try again.
        </p>
        <div className="flex justify-center gap-3">
          <button type="button" onClick={reset} className="btn btn-primary">
            Try Again
          </button>
          <Link href="/" className="btn btn-ghost">
            Go Home
          </Link>
        </div>
      </div>
    </main>
  );
}
