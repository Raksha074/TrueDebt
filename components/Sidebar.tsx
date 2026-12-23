"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Calculator,
    FileSearch,
    Sparkles,
    GraduationCap,
    ShieldCheck,
    Menu,
    X,
} from "lucide-react";

export default function Sidebar({
    onPreset,
}: {
    onPreset?: (type: "us" | "uk" | "india") => void;
}) {
    const pathname = usePathname();
    const [open, setOpen] = useState(false);

    const handlePreset = (type: "us" | "uk" | "india") => {
        onPreset?.(type);
        setOpen(false);
    };

    return (
        <>
            {/* Mobile & Tablet Top Bar */}
            <div className="glass-panel flex items-center justify-between rounded-2xl px-4 py-3 lg:hidden">
                <Link href="/" className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400/25 to-emerald-400/10 text-teal-300 ring-1 ring-teal-300/40">
                        <Sparkles className="h-4 w-4" />
                    </div>
                    <span className="font-serif text-lg font-semibold tracking-wide text-white">
                        TrueDebt
                    </span>
                </Link>

                <button
                    onClick={() => setOpen((prev) => !prev)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 transition hover:bg-white/10"
                    aria-label="Toggle menu"
                >
                    {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
            </div>

            {/* Collapsible Menu (Mobile/Tab) + Fixed Sidebar (Laptop/Desktop) */}
            <aside
                className={`glass-panel w-full flex-col justify-between rounded-3xl p-5 lg:sticky lg:top-6 lg:flex lg:h-[calc(100vh-3rem)] lg:w-64 lg:shrink-0 ${open ? "flex" : "hidden lg:flex"
                    }`}
            >
                <div>
                    {/* Desktop Brand Logo */}
                    <div className="mb-7 hidden flex-col items-center border-b border-white/10 pb-5 text-center lg:flex">
                        <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-400/25 to-emerald-400/10 text-teal-300 ring-1 ring-teal-300/40">
                            <Sparkles className="h-5 w-5" />
                        </div>
                        <span className="font-serif text-2xl font-semibold tracking-wide text-white">
                            TrueDebt
                        </span>
                        <span className="mt-0.5 text-[10px] uppercase tracking-[0.22em] text-teal-200/70">
                            Clarity • Audit • Freedom
                        </span>
                    </div>

                    {/* Navigation Links */}
                    <nav className="space-y-2">
                        <Link
                            href="/"
                            onClick={() => setOpen(false)}
                            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${pathname === "/"
                                    ? "bg-gradient-to-r from-sky-400/35 to-teal-400/20 text-white shadow-sm ring-1 ring-sky-300/40"
                                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                                }`}
                        >
                            <Calculator className="h-4 w-4 text-teal-300" />
                            <span>Loan Simulator</span>
                        </Link>

                        <Link
                            href="/analyzer"
                            onClick={() => setOpen(false)}
                            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${pathname === "/analyzer"
                                    ? "bg-gradient-to-r from-sky-400/35 to-teal-400/20 text-white shadow-sm ring-1 ring-sky-300/40"
                                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                                }`}
                        >
                            <FileSearch className="h-4 w-4 text-purple-300" />
                            <span>PDF Sanction Audit</span>
                        </Link>
                    </nav>

                    {/* Quick Loan Presets */}
                    {onPreset && (
                        <div className="mt-6 border-t border-white/10 pt-5">
                            <p className="mb-2.5 px-2 text-[11px] font-semibold uppercase tracking-widest text-teal-200/60">
                                Quick Presets
                            </p>
                            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3 lg:grid-cols-1">
                                <button
                                    onClick={() => handlePreset("us")}
                                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-slate-200 transition hover:bg-white/10"
                                >
                                    <GraduationCap className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                                    <span>MS in USA (₹50L)</span>
                                </button>
                                <button
                                    onClick={() => handlePreset("uk")}
                                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-slate-200 transition hover:bg-white/10"
                                >
                                    <GraduationCap className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                                    <span>UK Masters (₹35L)</span>
                                </button>
                                <button
                                    onClick={() => handlePreset("india")}
                                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-slate-200 transition hover:bg-white/10"
                                >
                                    <GraduationCap className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                                    <span>India MBA (₹22L)</span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Bottom Tagline */}
                <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-3.5">
                    <div className="flex items-center gap-2 text-xs font-medium text-teal-200">
                        <ShieldCheck className="h-4 w-4 shrink-0 text-teal-300" />
                        <span>Zero Bank Bias</span>
                    </div>
                    <p className="mt-1 font-serif text-xs italic text-slate-300/80">
                        Borrow smart. Graduate free.
                    </p>
                </div>
            </aside>
        </>
    );
}