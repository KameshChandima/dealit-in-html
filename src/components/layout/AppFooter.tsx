"use client";

import Link from "next/link";
import {
    Facebook,
    Twitter,
    Instagram,
    Youtube,
    Mail,
    Phone,
    MapPin,
    ShieldCheck,
    CreditCard,
    Truck,
    Award,
    ArrowRight,
    Heart,
    ExternalLink,
} from "lucide-react";

const footerLinks = {
    auctions: [
        { name: "Live Auctions", href: "/auctions" },
        { name: "Upcoming", href: "/auctions/upcoming" },
        { name: "Past Results", href: "/auctions/past" },
        { name: "Featured Lots", href: "/auctions/featured" },
    ],
    account: [
        { name: "My Bids", href: "/bids" },
        { name: "Watchlist", href: "/watchlist" },
        { name: "Wallet", href: "/wallet" },
        { name: "Settings", href: "/settings" },
    ],
    support: [
        { name: "Help Center", href: "/help" },
        { name: "Contact Us", href: "/contact" },
        { name: "FAQs", href: "/faq" },
        { name: "Shipping Info", href: "/shipping" },
    ],
    legal: [
        { name: "Terms of Service", href: "/terms" },
        { name: "Privacy Policy", href: "/privacy" },
        { name: "Auction Rules", href: "/rules" },
        { name: "Buyer Protection", href: "/protection" },
    ],
};

const socialLinks = [
    { icon: <Facebook className="h-5 w-5" />, href: "#", label: "Facebook" },
    { icon: <Twitter className="h-5 w-5" />, href: "#", label: "Twitter" },
    { icon: <Instagram className="h-5 w-5" />, href: "#", label: "Instagram" },
    { icon: <Youtube className="h-5 w-5" />, href: "#", label: "YouTube" },
];

const trustBadges = [
    { icon: <ShieldCheck className="h-5 w-5" />, text: "Secure Bidding", color: "emerald" },
    { icon: <CreditCard className="h-5 w-5" />, text: "Safe Payments", color: "cyan" },
    { icon: <Truck className="h-5 w-5" />, text: "Insured Delivery", color: "violet" },
    { icon: <Award className="h-5 w-5" />, text: "Verified Sellers", color: "amber" },
];

export default function AppFooter() {
    return (
        <footer className="relative overflow-hidden border-t border-white/10 bg-gradient-to-b from-[#080c14] to-[#050810]">
            {/* Background effects */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -left-40 top-0 h-[400px] w-[400px] rounded-full bg-emerald-500/[0.03] blur-[150px]" />
                <div className="absolute -right-40 top-1/2 h-[400px] w-[400px] rounded-full bg-cyan-500/[0.03] blur-[150px]" />
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:40px_40px]" />
            </div>

            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* Trust Badges */}
                <div className="border-b border-white/10 py-8">
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                        {trustBadges.map((badge, i) => {
                            const colors = {
                                emerald: "from-emerald-500/10 to-emerald-500/5 border-emerald-500/20 text-emerald-400",
                                cyan: "from-cyan-500/10 to-cyan-500/5 border-cyan-500/20 text-cyan-400",
                                violet: "from-violet-500/10 to-violet-500/5 border-violet-500/20 text-violet-400",
                                amber: "from-amber-500/10 to-amber-500/5 border-amber-500/20 text-amber-400",
                            }[badge.color];

                            return (
                                <div
                                    key={i}
                                    className={`flex items-center gap-3 rounded-xl border bg-gradient-to-r p-4 ${colors}`}
                                >
                                    {badge.icon}
                                    <span className="text-sm font-semibold text-white/80">{badge.text}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Main Footer Content */}
                <div className="grid gap-10 py-12 lg:grid-cols-[1.5fr_2fr]">
                    {/* Left: Brand & Newsletter */}
                    <div>
                        {/* Logo */}
                        <Link href="/" className="inline-flex items-center gap-3">
                            <div className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 font-black text-white shadow-lg">
                                D
                            </div>
                            <div>
                                <div className="text-lg font-black tracking-wide text-white">DEAL IT</div>
                                <div className="text-xs text-white/50">Premium Auctions</div>
                            </div>
                        </Link>

                        <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/50">
                            The premier destination for luxury watch auctions. Bid on verified timepieces from trusted sellers worldwide.
                        </p>

                        {/* Newsletter */}
                        <div className="mt-6">
                            <div className="text-sm font-bold text-white">Subscribe to our newsletter</div>
                            <p className="mt-1 text-xs text-white/40">Get updates on new auctions and exclusive offers.</p>
                            <div className="mt-3 flex gap-2">
                                <div className="relative flex-1">
                                    <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                                    <input
                                        type="email"
                                        placeholder="Enter your email"
                                        className="w-full rounded-xl border-2 border-white/10 bg-white/5 py-3 pl-11 pr-4 text-sm text-white placeholder:text-white/30 outline-none transition focus:border-emerald-500/50"
                                    />
                                </div>
                                <button className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-white transition hover:opacity-90">
                                    <ArrowRight className="h-5 w-5" />
                                </button>
                            </div>
                        </div>

                        {/* Social Links */}
                        <div className="mt-6 flex items-center gap-3">
                            {socialLinks.map((social, i) => (
                                <a
                                    key={i}
                                    href={social.href}
                                    aria-label={social.label}
                                    className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/5 text-white/50 transition-all hover:border-white/20 hover:bg-white/10 hover:text-white"
                                >
                                    {social.icon}
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Right: Links */}
                    <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
                        <div>
                            <h4 className="text-sm font-bold text-white">Auctions</h4>
                            <ul className="mt-4 space-y-3">
                                {footerLinks.auctions.map((link) => (
                                    <li key={link.name}>
                                        <Link
                                            href={link.href}
                                            className="group flex items-center gap-1 text-sm text-white/50 transition hover:text-white"
                                        >
                                            {link.name}
                                            <ExternalLink className="h-3 w-3 opacity-0 transition group-hover:opacity-100" />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <h4 className="text-sm font-bold text-white">Account</h4>
                            <ul className="mt-4 space-y-3">
                                {footerLinks.account.map((link) => (
                                    <li key={link.name}>
                                        <Link
                                            href={link.href}
                                            className="group flex items-center gap-1 text-sm text-white/50 transition hover:text-white"
                                        >
                                            {link.name}
                                            <ExternalLink className="h-3 w-3 opacity-0 transition group-hover:opacity-100" />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <h4 className="text-sm font-bold text-white">Support</h4>
                            <ul className="mt-4 space-y-3">
                                {footerLinks.support.map((link) => (
                                    <li key={link.name}>
                                        <Link
                                            href={link.href}
                                            className="group flex items-center gap-1 text-sm text-white/50 transition hover:text-white"
                                        >
                                            {link.name}
                                            <ExternalLink className="h-3 w-3 opacity-0 transition group-hover:opacity-100" />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <h4 className="text-sm font-bold text-white">Legal</h4>
                            <ul className="mt-4 space-y-3">
                                {footerLinks.legal.map((link) => (
                                    <li key={link.name}>
                                        <Link
                                            href={link.href}
                                            className="group flex items-center gap-1 text-sm text-white/50 transition hover:text-white"
                                        >
                                            {link.name}
                                            <ExternalLink className="h-3 w-3 opacity-0 transition group-hover:opacity-100" />
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Contact Info */}
                <div className="border-t border-white/10 py-6">
                    <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-white/40">
                        <a href="mailto:support@dealit.com" className="flex items-center gap-2 transition hover:text-white">
                            <Mail className="h-4 w-4" />
                            support@dealit.com
                        </a>
                        <span className="hidden h-1 w-1 rounded-full bg-white/20 sm:block" />
                        <a href="tel:+94112345678" className="flex items-center gap-2 transition hover:text-white">
                            <Phone className="h-4 w-4" />
                            +94 11 234 5678
                        </a>
                        <span className="hidden h-1 w-1 rounded-full bg-white/20 sm:block" />
                        <span className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            Colombo, Sri Lanka
                        </span>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-white/10 py-6">
                    <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                        <div className="flex items-center gap-1 text-sm text-white/40">
                            © {new Date().getFullYear()} Deal It. Made with
                            <Heart className="h-4 w-4 text-rose-400" />
                            in Sri Lanka
                        </div>

                        <div className="flex items-center gap-4">
                            <span className="flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-400">
                                <span className="relative flex h-2 w-2">
                                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                                </span>
                                All Systems Operational
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
