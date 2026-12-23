"use client";

import {
    AlertTriangle,
    ShieldCheck,
    HelpCircle,
    Gauge,
} from "lucide-react";
import type { AuditReport } from "@/types/loan";

type RedFlagItem = {
    title?: string;
    severity?: string;
    explanation?: string;
    description?: string;
    clause?: string;
};

function getSeverityStyle(severity?: string) {
    const s = (severity || "medium").toLowerCase();
    if (s === "high") {
        return "border-red-400/30 bg-red-500/10 text-red-200";
    }
    if (s === "low") {
        return "border-emerald-400/30 bg-emerald-500/10 text-emerald-200";
    }
    return "border-amber-400/30 bg-amber-500/10 text-amber-200";
}

function getBadgeStyle(severity?: string) {
    const s = (severity || "medium").toLowerCase();
    if (s === "high") {
        return "bg-red-500/20 text-red-300";
    }
    if (s === "low") {
        return "bg-emerald-500/20 text-emerald-300";
    }
    return "bg-amber-500/20 text-amber-300";
}

export default function RedFlagReport({ report }: { report: AuditReport }) {
    const raw = report as unknown as Record<string, unknown>;

    const riskScore =
        typeof raw?.risk_score === "number"
            ? raw.risk_score
            : typeof raw?.riskScore === "number"
                ? raw.riskScore
                : 0;

    const summary =
        typeof raw?.summary === "string"
            ? raw.summary
            : "Here are the key findings extracted from your loan sanction letter.";

    const redFlags: RedFlagItem[] = Array.isArray(report?.red_flags)
        ? (report.red_flags as RedFlagItem[])
        : Array.isArray(raw?.redFlags)
            ? (raw.redFlags as RedFlagItem[])
            : [];

    const questions: string[] = Array.isArray(raw?.questions_to_ask)
        ? (raw.questions_to_ask as string[])
        : Array.isArray(raw?.questionsToAskBank)
            ? (raw.questionsToAskBank as string[])
            : Array.isArray(raw?.questionsToAsk)
                ? (raw.questionsToAsk as string[])
                : [];

    const riskBadgeClass =
        riskScore >= 70
            ? "bg-red-500/20 text-red-300 ring-1 ring-red-400/30"
            : riskScore >= 40
                ? "bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/30"
                : "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30";

    return (
        <div className="space-y-6">
            {/* Risk Score + Summary Header */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 sm:flex-row sm:items-center">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-300/80">
                        <Gauge className="h-4 w-4 text-teal-300" />
                        <span>Overall Loan Risk Summary</span>
                    </div>
                    <p className="max-w-2xl text-sm leading-relaxed text-slate-200">
                        {summary}
                    </p>
                </div>

                <div
                    className={`flex shrink-0 flex-col items-center justify-center rounded-2xl px-5 py-3 ${riskBadgeClass}`}
                >
                    <span className="text-2xl font-bold leading-none">
                        {riskScore}
                        <span className="text-sm font-normal opacity-80">/100</span>
                    </span>
                    <span className="mt-1 text-[10px] font-medium uppercase tracking-wider opacity-90">
                        Risk Score
                    </span>
                </div>
            </div>

            {/* Detected Red Flags */}
            <div className="space-y-3">
                <div className="flex items-center gap-2 text-white">
                    <AlertTriangle className="h-4 w-4 text-amber-300" />
                    <h2 className="text-base font-semibold">Detected Red Flags</h2>
                </div>

                {redFlags.length === 0 ? (
                    <p className="flex items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
                        <ShieldCheck className="h-4 w-4 shrink-0" />
                        No obvious red flags detected in the extracted text.
                    </p>
                ) : (
                    <div className="grid gap-3">
                        {redFlags.map((flag, idx) => (
                            <div
                                key={`${flag.title || "flag"}-${idx}`}
                                className={`rounded-2xl border p-4 ${getSeverityStyle(
                                    flag.severity
                                )}`}
                            >
                                <div className="mb-1.5 flex items-center justify-between gap-2">
                                    <h3 className="text-sm font-semibold text-white">
                                        {flag.title || `Clause #${idx + 1}`}
                                    </h3>
                                    <span
                                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${getBadgeStyle(
                                            flag.severity
                                        )}`}
                                    >
                                        {flag.severity || "medium"}
                                    </span>
                                </div>
                                <p className="text-xs leading-relaxed text-slate-200/90">
                                    {flag.explanation || flag.description || flag.clause || "—"}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Questions to Ask the Bank */}
            {questions.length > 0 && (
                <div className="space-y-3">
                    <div className="flex items-center gap-2 text-white">
                        <HelpCircle className="h-4 w-4 text-teal-300" />
                        <h2 className="text-base font-semibold">
                            Questions to Ask the Bank Before Signing
                        </h2>
                    </div>

                    <ul className="space-y-2 rounded-2xl border border-white/10 bg-white/5 p-4 text-xs leading-relaxed text-slate-200 sm:text-sm">
                        {questions.map((q, idx) => (
                            <li key={idx} className="flex items-start gap-2.5">
                                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-400/15 text-[11px] font-semibold text-teal-300">
                                    {idx + 1}
                                </span>
                                <span>{q}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}