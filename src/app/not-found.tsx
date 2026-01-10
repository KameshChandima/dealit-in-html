import Link from "next/link";

export default function NotFound() {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
            <h1 className="text-2xl font-semibold">404 - Not Found</h1>
            <p className="mt-2 text-slate-600 dark:text-slate-300">
                This page does not exist.
            </p>
            <Link
                href="/"
                className="mt-4 inline-block rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700"
            >
                Go Home
            </Link>
        </div>
    );
}
