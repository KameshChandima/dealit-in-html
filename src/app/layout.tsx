import "./globals.css";
import Providers from "./providers";

export const metadata = {
    title: "Deal It",
    description: "Premium Auctions",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" className="theme-light">
            <body className="font-sans">
                <Providers>{children}</Providers>
            </body>
        </html>
    );
}
