import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-base-100 flex items-center justify-center px-4 py-16">
      <div className="max-w-lg text-center space-y-6 bg-base-200 border border-base-300 rounded-box p-10 shadow-sm">
        <p className="font-accent text-2xl text-secondary">Oops! Empty Dabba</p>
        <h1 className="text-4xl font-heading text-neutral">404 — Page Not Found</h1>
        <p className="text-neutral/80">
          The page you are looking for might have been moved, or the jar has already been emptied.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-primary">
            Back to Home
          </Link>
          <Link href="/shop" className="btn btn-outline border-neutral text-neutral">
            Browse Snacks
          </Link>
        </div>
      </div>
    </main>
  );
}
