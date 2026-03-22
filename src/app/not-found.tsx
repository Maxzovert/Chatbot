import Link from "next/link";
import { APP_NAME } from "@/lib/constants";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-surface px-4 text-center">
      <p className="font-display text-sm font-semibold tracking-wide text-neon-green">404</p>
      <h1 className="text-2xl font-semibold text-zinc-100">This route does not exist</h1>
      <p className="max-w-md text-sm text-zinc-400">
        Head back to {APP_NAME} and keep grinding — wrong spawn, right mindset.
      </p>
      <Link
        href="/"
        className="rounded-xl border border-neon-green/35 bg-neon-green/10 px-5 py-2.5 text-sm font-medium text-neon-green shadow-glow transition hover:border-neon-green/55"
      >
        Return home
      </Link>
    </div>
  );
}
