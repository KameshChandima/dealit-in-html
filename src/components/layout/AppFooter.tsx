
"use client";

export default function AppFooter() {
    return (
        <div className="mt-8 border-t border-white/10 px-6 py-5 text-xs text-white/55 sm:px-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                {/* Left */}
                <div>
                    © {new Date().getFullYear()} Deal It — Premium Auctions
                </div>

                {/* Right badges */}
                <div className="flex items-center gap-3">
                    <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
                        Secure bidding
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
                        Verified sellers
                    </span>
                </div>
            </div>
        </div>
    );
}
