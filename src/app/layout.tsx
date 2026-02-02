import "./globals.css";
import { Inter } from "next/font/google";
import Providers from "./providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
    title: "Deal It",
    description: "Premium Auctions",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" className="theme-light">
            <body className={inter.className}>
                <Providers>{children}</Providers>
            </body>
        </html>
    );
}
