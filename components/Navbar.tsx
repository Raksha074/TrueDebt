"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldAlert, Calculator, FileSearch } from "lucide-react";

export default function Navbar() {
    const pathname = usePathname();

    return (
        <header className="sticky top-0 z-50 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
                <Link href="/" className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
                        <ShieldAlert className="h-4.5 w-4.5" />
                    </div>
                    <span className="text-lg font-semibold tracking-tight text-white">
                        True<span className="text-emerald-400">Debt</span>
                    </span>
                </Link>

                <nav className="flex items-center gap-1 rounded-xl border border-zinc-800 bg-zinc-900/70 p-1">
                    <Link
                        href="/"
                        className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${pathname === "/"
                                ? "bg-zinc-800 text-white"
                                : "text-zinc-400 hover:text-zinc-200"
                            }`}
                    >
                        <Calculator className="h-4 w-4" />
                        <span>Calculator</span>
                    </Link>
                    <Link
                        href="/analyzer"
                        className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${pathname === "/analyzer"
                                ? "bg-zinc-800 text-white"
                                : "text-zinc-400 hover:text-zinc-200"
                            }`}
                    >
                        <FileSearch className="h-4 w-4" />
                        <span>PDF Scanner</span>
                    </Link>
                </nav>
            </div>
        </header>
    );
}