"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    AlertTriangle,
    Percent,
    Clock3,
    Sparkles,
    ArrowLeft,
    ArrowUpRight,
    Trash2,
    Scale,
} from "lucide-react";
import Sidebar from "@/components/Sidebar";
import PdfDropzone from "@/components/PdfDropzone";
import RedFlagReport from "@/components/RedFlagReport";
import { extractTextFromPdf } from "@/lib/pdf";
import type { AuditReport } from "@/types/loan";

type SavedAudit = {
    id: string;
    bank_name: string;
    file_name: string | null;
    report_json: AuditReport;
    created_at: string;
};

const CHECKS = [
    {
        icon: Percent,
        title: "Floating Rate Spreads",
        desc: "Spots vague reset clauses and high spread margins hidden above the base rate.",
    },
    {
        icon: Clock3,
        title: "Moratorium Compounding",
        desc: "Flags when banks capitalize unpaid study-period interest into your principal.",
    },
    {
        icon: AlertTriangle,
        title: "Add-on Fees & Insurance",
        desc: "Detects mandatory loan protection insurance, forex markup, and prepayment penalties.",
    },
];

function getOrCreateSessionId() {
    if (typeof window === "undefined") return "";
    const key = "truedebt_session_id";
    let id = localStorage.getItem(key);
    if (!id) {
        id = crypto.randomUUID();
        localStorage.setItem(key, id);
    }
    return id;
}

function buildSimulatorHref(reportData: unknown, fallbackBankName?: string) {
    const r = (reportData || {}) as Record<string, unknown>;
    const params = new URLSearchParams();

    const bank =
        (typeof r.bankName === "string" && r.bankName.trim()) ||
        (typeof r.bank_name === "string" && r.bank_name.trim()) ||
        (typeof fallbackBankName === "string" && fallbackBankName.trim()) ||
        "";
    if (bank) params.set("bank", bank);

    const pickNum = (...keys: string[]) => {
        for (const k of keys) {
            const val = Number(r[k]);
            if (Number.isFinite(val) && val > 0) return val;
        }
        return null;
    };

    const principal = pickNum("principal", "loanAmount", "loan_amount");
    const rate = pickNum("annualRate", "interestRate", "interest_rate", "rate");
    const tenure = pickNum("tenureYears", "tenure_years", "tenure");
    const moratorium = pickNum("moratoriumMonths", "moratorium_months", "moratorium");
    const fee = pickNum("processingFeePct", "processing_fee_pct", "processingFee");
    const forex = pickNum("forexMarkupPct", "forex_markup_pct", "forexMarkup");
    const insurance = pickNum("insuranceAddOn", "insurance_add_on", "insurance");

    if (principal !== null) params.set("principal", String(principal));
    if (rate !== null) params.set("rate", String(rate));
    if (tenure !== null) params.set("tenure", String(tenure));
    if (moratorium !== null) params.set("moratorium", String(moratorium));
    if (fee !== null) params.set("fee", String(fee));
    if (forex !== null) params.set("forex", String(forex));
    if (insurance !== null) params.set("insurance", String(insurance));

    const qs = params.toString();
    return qs ? `/?${qs}` : "/";
}

export default function AnalyzerPage() {
    const [sessionId, setSessionId] = useState("");
    const [bankName, setBankName] = useState("");
    const [activeBankLabel, setActiveBankLabel] = useState("");
    const [fileName, setFileName] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [report, setReport] = useState<AuditReport | null>(null);
    const [savedAudits, setSavedAudits] = useState<SavedAudit[]>([]);

    useEffect(() => {
        const id = getOrCreateSessionId();
        setSessionId(id);
        if (id) {
            fetch(`/api/audits?sessionId=${encodeURIComponent(id)}`)
                .then((r) => r.json())
                .then((data) => {
                    if (Array.isArray(data.audits)) {
                        setSavedAudits(data.audits);
                    }
                })
                .catch(() => { });
        }
    }, []);

    async function handleFileSelect(file: File) {
        setFileName(file.name);
        setError(null);
        setReport(null);
        setLoading(true);

        const label =
            bankName.trim() || file.name.replace(/\.pdf$/i, "") || "Bank Offer";
        setActiveBankLabel(label);

        try {
            const text = await extractTextFromPdf(file);
            if (!text || text.length < 30) {
                throw new Error(
                    "Could not extract text from this PDF. Please make sure it is not a scanned image."
                );
            }

            const res = await fetch("/api/analyze", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text }),
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || "Analysis failed.");
            }

            const parsed = data as AuditReport;
            setReport(parsed);

            if (sessionId) {
                const saveRes = await fetch("/api/audits", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        sessionId,
                        bankName: label,
                        fileName: file.name,
                        report: parsed,
                    }),
                });
                if (saveRes.ok) {
                    const savedData = await saveRes.json();
                    if (savedData.audit) {
                        setSavedAudits((prev) => [savedData.audit, ...prev].slice(0, 10));
                        setBankName("");
                    }
                }
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong.");
        } finally {
            setLoading(false);
        }
    }

    async function handleDeleteAudit(id: string) {
        if (!sessionId) return;
        setSavedAudits((prev) => prev.filter((a) => a.id !== id));
        await fetch(
            `/api/audits?id=${encodeURIComponent(id)}&sessionId=${encodeURIComponent(
                sessionId
            )}`,
            { method: "DELETE" }
        ).catch(() => { });
    }

    return (
        <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-5 overflow-x-hidden px-3 py-4 sm:gap-6 sm:px-5 sm:py-6 lg:flex-row lg:px-6">
            <Sidebar />

            <main className="flex-1 space-y-5 sm:space-y-6">
                {/* Top Header with Same TrueDebt Logo */}
                <header className="glass-panel flex flex-col justify-between gap-4 rounded-2xl px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
                    <div className="flex items-center gap-3">
                        <Link
                            href="/"
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-400/30 to-emerald-400/10 text-teal-300 shadow-lg shadow-teal-500/10 ring-1 ring-teal-300/40"
                        >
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
                        </Link>

                        <div>
                            <div className="flex items-center gap-2">
                                <Link
                                    href="/"
                                    className="font-serif text-xl font-semibold tracking-wide text-white sm:text-2xl"
                                >
                                    True<span className="text-teal-300">Debt</span>
                                </Link>
                                <span className="hidden rounded-full border border-purple-300/30 bg-purple-400/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-purple-200 sm:inline-block">
                                    PDF Sanction Audit
                                </span>
                            </div>
                            <p className="text-xs text-slate-300/80">
                                Upload your education loan offer letter to spot hidden clauses.
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/"
                        className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Back to Simulator</span>
                    </Link>
                </header>

                {/* Intro + Bank Name + Dropzone */}
                <section className="glass-panel rounded-3xl p-5 sm:p-6">
                    <div className="mb-5">
                        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-teal-300/30 bg-teal-400/10 px-3 py-1 text-xs font-medium text-teal-200">
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>Private browser-side PDF parsing</span>
                        </div>
                        <h1 className="font-serif text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                            AI Sanction Letter <span className="text-teal-300">Auditor</span>
                        </h1>
                        <p className="mt-1.5 max-w-2xl text-xs text-slate-300/85 sm:text-sm">
                            Catch floating-rate traps, moratorium compounding, mandatory insurance,
                            and compare multiple bank offers side-by-side.
                        </p>
                    </div>

                    <div className="mb-4 max-w-sm">
                        <label className="mb-1.5 block text-xs font-medium text-slate-300">
                            Bank / Lender Name (optional, for comparison)
                        </label>
                        <input
                            type="text"
                            value={bankName}
                            onChange={(e) => setBankName(e.target.value)}
                            placeholder="e.g., SBI, HDFC Credila, Prodigy Finance"
                            className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-sm text-white placeholder-slate-400/70 outline-none transition focus:border-teal-300/50 focus:bg-white/10"
                        />
                    </div>

                    <PdfDropzone
                        fileName={fileName}
                        loading={loading}
                        onFileSelect={handleFileSelect}
                    />

                    {error && (
                        <div className="mt-5 rounded-xl border border-red-400/30 bg-red-950/40 p-4 text-sm text-red-200">
                            {error}
                        </div>
                    )}
                </section>

                {/* 3 Check Cards (before upload) */}
                {!report && !loading && (
                    <div className="grid gap-4 sm:grid-cols-3">
                        {CHECKS.map(({ icon: Icon, title, desc }) => (
                            <div
                                key={title}
                                className="glass-panel rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-teal-300/35"
                            >
                                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-teal-400/15 text-teal-300 ring-1 ring-teal-300/30">
                                    <Icon className="h-4 w-4" />
                                </div>
                                <h3 className="text-sm font-semibold text-white">{title}</h3>
                                <p className="mt-1 text-xs leading-relaxed text-slate-300/80">
                                    {desc}
                                </p>
                            </div>
                        ))}
                    </div>
                )}

                {/* Current Audit Report Output */}
                {report && (
                    <div className="glass-panel space-y-4 rounded-3xl p-5 sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                            <div>
                                <p className="text-xs text-slate-400">Audit Complete</p>
                                <h2 className="text-base font-semibold text-white">
                                    {activeBankLabel || "Bank Offer"}
                                </h2>
                            </div>
                            <Link
                                href={buildSimulatorHref(report, activeBankLabel)}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-teal-300/40 bg-teal-400/15 px-4 py-2 text-xs font-semibold text-teal-200 transition hover:bg-teal-400/25"
                            >
                                <span>Open in Simulator</span>
                                <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>

                        <RedFlagReport report={report} />
                    </div>
                )}

                {/* Side-by-Side Bank Offer Comparison History */}
                {savedAudits.length > 0 && (
                    <section className="glass-panel rounded-3xl p-5 sm:p-6">
                        <div className="mb-4 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <Scale className="h-4 w-4 text-teal-300" />
                                <h2 className="text-base font-semibold text-white">
                                    Saved Bank Offer Comparison
                                </h2>
                            </div>
                            <span className="text-xs text-slate-300/75">
                                {savedAudits.length} saved
                            </span>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[540px] text-left text-xs">
                                <thead>
                                    <tr className="border-b border-white/10 text-slate-300/80">
                                        <th className="pb-2.5 pr-4 font-medium">Bank / Offer</th>
                                        <th className="pb-2.5 pr-4 font-medium">Risk Score</th>
                                        <th className="pb-2.5 pr-4 font-medium">Red Flags</th>
                                        <th className="pb-2.5 pr-4 font-medium">Summary</th>
                                        <th className="pb-2.5 text-right font-medium">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {savedAudits.map((a) => {
                                        const reportData = a.report_json as unknown as Record<string, unknown>;
                                        const risk =
                                            typeof reportData?.riskScore === "number"
                                                ? reportData.riskScore
                                                : typeof reportData?.risk_score === "number"
                                                    ? reportData.risk_score
                                                    : 0;
                                        const flagsList = Array.isArray(a.report_json?.red_flags)
                                            ? a.report_json.red_flags
                                            : Array.isArray(reportData?.redFlags)
                                                ? reportData.redFlags
                                                : [];
                                        const flags = flagsList.length;
                                        const summaryText =
                                            typeof reportData?.summary === "string"
                                                ? reportData.summary
                                                : "—";

                                        return (
                                            <tr key={a.id} className="align-top text-slate-200">
                                                <td className="py-3 pr-4 font-semibold text-white">
                                                    {a.bank_name}
                                                    <div className="text-[10px] font-normal text-slate-400">
                                                        {new Date(a.created_at).toLocaleDateString("en-IN", {
                                                            day: "numeric",
                                                            month: "short",
                                                        })}
                                                    </div>
                                                </td>
                                                <td className="py-3 pr-4">
                                                    <span
                                                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${risk >= 70
                                                            ? "bg-red-500/20 text-red-300"
                                                            : risk >= 40
                                                                ? "bg-amber-500/20 text-amber-300"
                                                                : "bg-emerald-500/20 text-emerald-300"
                                                            }`}
                                                    >
                                                        {risk}/100
                                                    </span>
                                                </td>
                                                <td className="py-3 pr-4">{flags} flagged</td>
                                                <td className="max-w-xs py-3 pr-4 text-slate-300/85">
                                                    {summaryText}
                                                </td>
                                                <td className="py-3 text-right">
                                                    <div className="inline-flex items-center gap-1.5">
                                                        <Link
                                                            href={buildSimulatorHref(a.report_json, a.bank_name)}
                                                            className="inline-flex items-center gap-1 rounded-lg border border-teal-300/30 bg-teal-400/10 px-2 py-1 text-[11px] font-medium text-teal-200 transition hover:bg-teal-400/20"
                                                            title="Open in Simulator"
                                                        >
                                                            <span>Simulate</span>
                                                            <ArrowUpRight className="h-3 w-3" />
                                                        </Link>
                                                        <button
                                                            onClick={() => handleDeleteAudit(a.id)}
                                                            className="inline-flex rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-red-300"
                                                            aria-label="Delete saved audit"
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
}