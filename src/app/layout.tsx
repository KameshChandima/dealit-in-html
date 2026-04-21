"use client";

import "./globals.css";
import Providers from "./providers";
import useDisableDevTools from "@/hooks/useDisableDevTools";

export default function RootLayout({ children }: { children: React.ReactNode }) {
    useDisableDevTools();

    return (
        <html lang="en" className="theme-light" suppressHydrationWarning>
            <body className="font-sans" suppressHydrationWarning>
                <Providers>{children}</Providers>
            </body>
        </html>
    );
}
