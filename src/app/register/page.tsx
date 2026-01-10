export default function RegisterPage() {
    return (
        <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
            <h1 className="text-2xl font-semibold">Register</h1>
            <p className="mt-2 text-slate-600 dark:text-slate-300">Dummy register form.</p>

            <form className="mt-6 space-y-4">
                <input
                    className="w-full rounded-lg border border-slate-200 bg-transparent px-3 py-2 outline-none dark:border-slate-800"
                    placeholder="Full Name"
                />
                <input
                    className="w-full rounded-lg border border-slate-200 bg-transparent px-3 py-2 outline-none dark:border-slate-800"
                    placeholder="Email"
                />
                <input
                    type="password"
                    className="w-full rounded-lg border border-slate-200 bg-transparent px-3 py-2 outline-none dark:border-slate-800"
                    placeholder="Password"
                />
                <button
                    type="button"
                    className="w-full rounded-lg bg-emerald-600 px-3 py-2 font-semibold text-white hover:bg-emerald-700"
                >
                    Create Account
                </button>
            </form>
        </div>
    );
}
