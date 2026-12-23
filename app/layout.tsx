import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "TrueDebt — Real Cost of Education Loans",
    description:
        "Calculate hidden education loan costs, moratorium compounding, forex markup, and scan your sanction letter for red flags.",
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className="dark">
            <body className="min-h-screen bg-zinc-950 text-zinc-100 antialiased">
                {children}
            </body>
        </html>
    );
}
