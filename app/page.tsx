"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FileSearch, Share2, Check, Loader2 } from "lucide-react";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import KpiCards from "@/components/KpiCards";
import LoanInputs from "@/components/LoanInputs";
import ComparisonToggle from "@/components/ComparisonToggle";
import { calculateTrueLoanCost } from "@/lib/math";
import { formatCompact } from "@/lib/format";
import type { Currency, LoanInput } from "@/types/loan";

const DEFAULT_INPUT: LoanInput = {
    principal: 4000000,
    annualRate: 10.5,
    tenureYears: 10,
    moratoriumMonths: 30,
    processingFeePct: 1.5,
    forexMarkupPct: 2.0,
    insuranceAddOn: 45000,
    payInterestInMoratorium: false,
};

type BankPreset = {
    id: string;
    label: string;
    values?: Partial<LoanInput>;
};

const BANK_PRESETS: BankPreset[] = [
    {
        id: "custom",
        label: "Custom / Manual Bank",
    },
    {
        id: "sbi",
        label: "SBI Global Ed-Vantage (~)",
        values: {
            annualRate: 10.15,
            processingFeePct: 0.5,
            forexMarkupPct: 1.5,
            insuranceAddOn: 35000,
        },
    },
    {
        id: "hdfc_credila",
        label: "HDFC Credila (~)",
        values: {
            annualRate: 11.25,
            processingFeePct: 1.25,
            forexMarkupPct: 2.0,
            insuranceAddOn: 50000,
        },
    },
    {
        id: "avanse",
        label: "Avanse Financial (~)",
        values: {
            annualRate: 11.5,
            processingFeePct: 1.5,
            forexMarkupPct: 2.0,
            insuranceAddOn: 55000,
        },
    },
    {
        id: "icici",
        label: "ICICI Bank Education Loan (~)",
        values: {
            annualRate: 10.75,
            processingFeePct: 1.0,
            forexMarkupPct: 2.0,
            insuranceAddOn: 40000,
        },
    },
    {
        id: "prodigy",
        label: "Prodigy Finance (~)",
        values: {
            annualRate: 12.0,
            processingFeePct: 4.0,
            forexMarkupPct: 0,
            insuranceAddOn: 0,
        },
    },
];

function HomePageContent() {
    const searchParams = useSearchParams();
    const [input, setInput] = useState<LoanInput>(DEFAULT_INPUT);
    const [currency] = useState<Currency>("INR");
    const [selectedPreset, setSelectedPreset] = useState("custom");
    const [bankName, setBankName] = useState("");
    const [shareStatus, setShareStatus] = useState<"idle" | "saving" | "copied" | "error">("idle");

    // Load values sent from /analyzer via URL search params
    useEffect(() => {
        const bank = searchParams.get("bank");
        const principal = Number(searchParams.get("principal"));
        const rate = Number(searchParams.get("rate"));
        const tenure = Number(searchParams.get("tenure"));
        const moratorium = searchParams.get("moratorium");
        const fee = searchParams.get("fee");
        const forex = searchParams.get("forex");
        const insurance = searchParams.get("insurance");

        const hasAnyParam =
            Boolean(bank) ||
            principal > 0 ||
            rate > 0 ||
            tenure > 0 ||
            moratorium !== null ||
            fee !== null ||
            forex !== null ||
            insurance !== null;

        if (!hasAnyParam) return;

        setSelectedPreset("custom");
        if (bank) setBankName(bank);

        setInput((prev) => ({
            ...prev,
            ...(principal > 0 ? { principal } : {}),
            ...(rate > 0 ? { annualRate: rate } : {}),
            ...(tenure > 0 ? { tenureYears: tenure } : {}),
            ...(moratorium !== null && !Number.isNaN(Number(moratorium))
                ? { moratoriumMonths: Number(moratorium) }
                : {}),
            ...(fee !== null && !Number.isNaN(Number(fee))
                ? { processingFeePct: Number(fee) }
                : {}),
            ...(forex !== null && !Number.isNaN(Number(forex))
                ? { forexMarkupPct: Number(forex) }
                : {}),
            ...(insurance !== null && !Number.isNaN(Number(insurance))
                ? { insuranceAddOn: Number(insurance) }
                : {}),
        }));
    }, [searchParams]);

    const result = useMemo(() => calculateTrueLoanCost(input), [input]);

    const update = <K extends keyof LoanInput>(key: K, value: LoanInput[K]) => {
        setInput((prev) => ({ ...prev, [key]: value }));
    };

    function handleBankPresetChange(presetId: string) {
        setSelectedPreset(presetId);
        const preset = BANK_PRESETS.find((p) => p.id === presetId);
        if (!preset || !preset.values) {
            setBankName("");
            return;
        }
        setBankName(preset.label.replace(" (~)", ""));
        setInput((prev) => ({
            ...prev,
            ...preset.values,
        }));
    }

    function applyPreset(type: "us" | "uk" | "india") {
        setSelectedPreset("custom");
        if (type === "us") {
            setBankName("US Abroad Loan (Demo Preset)");
            setInput({
                principal: 5000000,
                annualRate: 11.2,
                tenureYears: 12,
                moratoriumMonths: 30,
                processingFeePct: 1.5,
                forexMarkupPct: 2.5,
                insuranceAddOn: 60000,
                payInterestInMoratorium: false,
            });
        } else if (type === "uk") {
            setBankName("UK Abroad Loan (Demo Preset)");
            setInput({
                principal: 3500000,
                annualRate: 10.8,
                tenureYears: 10,
                moratoriumMonths: 18,
                processingFeePct: 1.5,
                forexMarkupPct: 2.0,
                insuranceAddOn: 40000,
                payInterestInMoratorium: false,
            });
        } else {
            setBankName("India Loan (Demo Preset)");
            setInput({
                principal: 2200000,
                annualRate: 9.5,
                tenureYears: 8,
                moratoriumMonths: 24,
                processingFeePct: 1.0,
                forexMarkupPct: 0,
                insuranceAddOn: 25000,
                payInterestInMoratorium: false,
            });
        }
    }

    async function handleShare() {
        setShareStatus("saving");
        try {
            const res = await fetch("/api/share", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    bankName: bankName.trim() || "Custom / Demo Estimate",
                    currency,
                    ...input,
                    totalPaid: result.totalPaid,
                    totalInterest: result.totalInterest,
                    moratoriumInterest: result.moratoriumInterest,
                    processingFee: result.processingFee,
                    forexLoss: result.forexLoss,
                    hiddenCost: result.hiddenCost,
                    interestSavedIfPaidEarly: result.interestSavedIfPaidEarly,
                }),
            });

            const data = await res.json();
            if (!res.ok || !data?.slug) {
                throw new Error(data?.error || "Failed to create share link");
            }

            const shareUrl = `${window.location.origin}/s/${data.slug}`;
            await navigator.clipboard.writeText(shareUrl);
            setShareStatus("copied");
            setTimeout(() => setShareStatus("idle"), 2500);
        } catch (err) {
            console.error("Share error:", err);
            setShareStatus("error");
            setTimeout(() => setShareStatus("idle"), 2500);
        }
    }

    const totalOutflow = Math.max(1, result.totalPaid);

    const pillars = [
        {
            label: "Principal",
            amount: input.principal,
            pct: Math.round((input.principal / totalOutflow) * 100),
            bar: "from-teal-400 to-emerald-600",
        },
        {
            label: "Base Interest",
            amount: Math.max(0, result.totalInterest - result.moratoriumInterest),
            pct: Math.round(
                (Math.max(0, result.totalInterest - result.moratoriumInterest) /
                    totalOutflow) *
                100
            ),
            bar: "from-sky-400 to-blue-600",
        },
        {
            label: "Moratorium",
            amount: result.moratoriumInterest,
            pct: Math.max(4, Math.round((result.moratoriumInterest / totalOutflow) * 100)),
            bar: "from-indigo-400 to-purple-600",
        },
        {
            label: "Forex Loss",
            amount: result.forexLoss,
            pct: Math.max(3, Math.round((result.forexLoss / totalOutflow) * 100)),
            bar: "from-pink-400 to-rose-600",
        },
        {
            label: "Fees + Ins.",
            amount: result.processingFee + input.insuranceAddOn,
            pct: Math.max(
                3,
                Math.round(
                    ((result.processingFee + input.insuranceAddOn) / totalOutflow) * 100
                )
            ),
            bar: "from-amber-300 to-orange-500",
        },
    ];

    const gauges = [
        {
            label: "Principal Share",
            pct: Math.min(100, Math.round((input.principal / totalOutflow) * 100)),
            color: "#2dd4bf",
        },
        {
            label: "Hidden Shock",
            pct: Math.min(100, Math.round((result.hiddenCost / input.principal) * 100)),
            color: "#38bdf8",
        },
        {
            label: "Safe EMI Ratio",
            pct: 30,
            color: "#f472b6",
        },
        {
            label: "Early Pay Gain",
            pct: Math.min(
                100,
                Math.max(
                    8,
                    Math.round(
                        (result.interestSavedIfPaidEarly / Math.max(1, result.hiddenCost)) * 100
                    )
                )
            ),
            color: "#fbbf24",
        },
    ];

    return (
        <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-5 overflow-x-hidden px-3 py-4 sm:gap-6 sm:px-5 sm:py-6 lg:flex-row lg:px-6">
            {/* Responsive Left Sidebar / Mobile Topbar */}
            <Sidebar onPreset={applyPreset} />

            {/* Main Content */}
            <main className="flex-1 space-y-5 sm:space-y-6">
                {/* Clean 2-Row Header */}
                <header className="glass-panel space-y-3 rounded-2xl px-4 py-3.5 sm:px-5">
                    {/* Row 1: Brand + Primary Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-400/30 to-emerald-400/10 text-teal-300 shadow-lg shadow-teal-500/10 ring-1 ring-teal-300/40">
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    className="h-5 w-5"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M12 2L4 6v6c0 5.5 3.4 10.6 8 12 4.6-1.4 8-6.5 8-12V6l-8-4z" />
                                    <path d="M9 12l2 2 4-4" />
                                </svg>
                            </div>

                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="font-serif text-xl font-semibold tracking-wide text-white sm:text-2xl">
                                        True<span className="text-teal-300">Debt</span>
                                    </span>
                                    <span className="hidden whitespace-nowrap rounded-full border border-teal-300/30 bg-teal-400/10 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-teal-200 sm:inline-block">
                                        Loan Reality Check
                                    </span>
                                </div>
                                <p className="text-xs text-slate-300/80">
                                    Real repayment cost, moratorium compounding & hidden bank charges.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={handleShare}
                                disabled={shareStatus === "saving"}
                                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border px-3.5 py-2 text-xs font-medium transition disabled:opacity-60 ${shareStatus === "copied"
                                    ? "border-emerald-300/40 bg-emerald-400/20 text-emerald-200"
                                    : shareStatus === "error"
                                        ? "border-red-300/40 bg-red-400/20 text-red-200"
                                        : "border-white/15 bg-white/10 text-white hover:bg-white/20"
                                    }`}
                            >
                                {shareStatus === "saving" ? (
                                    <>
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                        <span>Saving...</span>
                                    </>
                                ) : shareStatus === "copied" ? (
                                    <>
                                        <Check className="h-3.5 w-3.5" />
                                        <span>Link Copied!</span>
                                    </>
                                ) : shareStatus === "error" ? (
                                    <span>Retry Share</span>
                                ) : (
                                    <>
                                        <Share2 className="h-3.5 w-3.5" />
                                        <span>Save & Share</span>
                                    </>
                                )}
                            </button>

                            <Link
                                href="/analyzer"
                                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-teal-300/30 bg-teal-400/15 px-3.5 py-2 text-xs font-medium text-teal-200 transition hover:bg-teal-400/25"
                            >
                                <FileSearch className="h-3.5 w-3.5" />
                                <span>Scan Offer PDF</span>
                            </Link>
                        </div>
                    </div>

                    {/* Row 2: Simulator Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 pt-3">
                        <ComparisonToggle
                            payInterestInMoratorium={input.payInterestInMoratorium}
                            onToggle={(v) => update("payInterestInMoratorium", v)}
                        />

                        <div className="flex flex-wrap items-center gap-2">
                            <select
                                value={selectedPreset}
                                onChange={(e) => handleBankPresetChange(e.target.value)}
                                className="rounded-xl border border-white/15 bg-slate-900/90 px-3 py-2 text-xs text-white focus:border-teal-400/50 focus:outline-none"
                            >
                                {BANK_PRESETS.map((preset) => (
                                    <option key={preset.id} value={preset.id}>
                                        {preset.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </header>

                {/* 4 Multi-Color Wave KPI Cards */}
                <KpiCards result={result} currency={currency} />

                {/* Middle Grid: Sliders + Charts */}
                <div className="grid gap-5 sm:gap-6 xl:grid-cols-12">
                    <div className="xl:col-span-5">
                        <LoanInputs input={input} currency={currency} onChange={update} />
                    </div>

                    <div className="space-y-5 sm:space-y-6 xl:col-span-7">
                        {/* Vertical Gradient Pillars */}
                        <div className="glass-panel rounded-3xl p-4 sm:p-6">
                            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2 className="text-base font-semibold text-white">
                                        True Outflow Breakdown
                                    </h2>
                                    {bankName.trim() && (
                                        <span className="rounded-full border border-teal-300/30 bg-teal-400/10 px-2.5 py-0.5 text-[11px] font-medium text-teal-200">
                                            Active: {bankName}
                                        </span>
                                    )}
                                </div>
                                <span className="text-xs text-teal-200/80">
                                    Total: {formatCompact(result.totalPaid, currency)}
                                </span>
                            </div>

                            <div className="overflow-x-auto pb-2">
                                <div className="grid min-w-[440px] grid-cols-5 items-end gap-3 pt-2">
                                    {pillars.map((p) => {
                                        const barHeight = Math.max(24, Math.min(140, p.pct * 1.9));
                                        return (
                                            <div
                                                key={p.label}
                                                className="flex flex-col items-center text-center"
                                            >
                                                <span className="text-[11px] text-slate-300">
                                                    {p.label}
                                                </span>
                                                <span className="mb-3 mt-0.5 text-xs font-bold text-white">
                                                    {formatCompact(p.amount, currency)}
                                                </span>
                                                <div className="flex h-36 w-full items-end justify-center">
                                                    <div
                                                        style={{ height: `${barHeight}px` }}
                                                        className={`flex w-full max-w-[64px] items-end justify-center rounded-2xl bg-gradient-to-b ${p.bar} pb-2.5 shadow-lg transition-all duration-300`}
                                                    >
                                                        <span className="text-[11px] font-bold text-white drop-shadow">
                                                            {p.pct}%
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* 4 Glowing Ring Gauges */}
                        <div className="glass-panel rounded-3xl p-4 sm:p-6">
                            <div className="mb-5 flex items-center justify-between">
                                <h2 className="text-base font-semibold text-white">
                                    Loan Health Ratios
                                </h2>
                                <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] text-slate-300">
                                    Live Metrics
                                </span>
                            </div>

                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                                {gauges.map((g) => {
                                    const radius = 32;
                                    const circumference = 2 * Math.PI * radius;
                                    const offset = circumference - (g.pct / 100) * circumference;

                                    return (
                                        <div
                                            key={g.label}
                                            className="flex flex-col items-center text-center"
                                        >
                                            <div className="relative flex h-24 w-24 items-center justify-center">
                                                <svg className="h-24 w-24 -rotate-90">
                                                    <circle
                                                        cx="48"
                                                        cy="48"
                                                        r={radius}
                                                        stroke="rgba(255,255,255,0.1)"
                                                        strokeWidth="6"
                                                        fill="transparent"
                                                    />
                                                    <circle
                                                        cx="48"
                                                        cy="48"
                                                        r={radius}
                                                        stroke={g.color}
                                                        strokeWidth="6"
                                                        strokeDasharray={circumference}
                                                        strokeDashoffset={offset}
                                                        strokeLinecap="round"
                                                        fill="transparent"
                                                    />
                                                </svg>
                                                <span className="absolute text-sm font-bold text-white">
                                                    {g.pct}%
                                                </span>
                                            </div>
                                            <span className="mt-1.5 text-xs text-slate-300">
                                                {g.label}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default function HomePage() {
    return (
        <Suspense fallback={null}>
            <HomePageContent />
        </Suspense>
    );
}