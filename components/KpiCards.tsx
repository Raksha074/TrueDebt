"use client";

import { IndianRupee, AlertTriangle, Wallet, TrendingDown } from "lucide-react";
import { formatCompact, formatMoney } from "@/lib/format";
import type { Currency, LoanResult } from "@/types/loan";

export default function KpiCards({
    result,
    currency,
}: {
    result: LoanResult;
    currency: Currency;
}) {
    const cards = [
        {
            title: "Monthly EMI",
            value: formatMoney(result.monthlyEmi, currency),
            sub: `Total: ${formatCompact(result.totalPaid, currency)}`,
            icon: IndianRupee,
            gradient: "from-teal-500/30 via-emerald-900/30 to-teal-950/50",
            border: "border-teal-300/30",
            waveFill: "rgba(45, 212, 191, 0.35)",
            badge: "text-teal-300",
        },
        {
            title: "Hidden Cost Shock",
            value: formatCompact(result.hiddenCost, currency),
            sub: "Moratorium + Forex + Fees",
            icon: AlertTriangle,
            gradient: "from-sky-500/30 via-blue-900/30 to-slate-950/50",
            border: "border-sky-300/30",
            waveFill: "rgba(56, 189, 248, 0.35)",
            badge: "text-sky-300",
        },
        {
            title: "Safe Starting Salary",
            value: `${formatMoney(result.recommendedMonthlySalary, currency)}`,
            sub: "Per month (30% EMI rule)",
            icon: Wallet,
            gradient: "from-purple-500/30 via-fuchsia-900/30 to-slate-950/50",
            border: "border-purple-300/30",
            waveFill: "rgba(192, 132, 252, 0.35)",
            badge: "text-purple-300",
        },
        {
            title: "Early Pay Savings",
            value: formatCompact(result.interestSavedIfPaidEarly, currency),
            sub: "If paid during study",
            icon: TrendingDown,
            gradient: "from-amber-500/30 via-orange-900/30 to-slate-950/50",
            border: "border-amber-300/30",
            waveFill: "rgba(251, 191, 36, 0.35)",
            badge: "text-amber-300",
        },
    ];

    return (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((c) => {
                const Icon = c.icon;
                return (
                    <div
                        key={c.title}
                        className={`relative overflow-hidden rounded-2xl border ${c.border} bg-gradient-to-br ${c.gradient} p-4 backdrop-blur-xl shadow-lg`}
                    >
                        <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-xl bg-white/15 text-white">
                            <Icon className="h-4 w-4" />
                        </div>
                        <p className="text-xs font-medium text-slate-200/85">{c.title}</p>
                        <p className="mt-1 text-2xl font-bold tracking-tight text-white">
                            {c.value}
                        </p>
                        <p className={`mt-1.5 text-[11px] font-medium ${c.badge}`}>{c.sub}</p>

                        {/* Bottom Aurora Wave SVG */}
                        <svg
                            viewBox="0 0 200 40"
                            preserveAspectRatio="none"
                            className="pointer-events-none absolute bottom-0 left-0 h-9 w-full"
                        >
                            <path
                                d="M0,22 C45,5 85,36 135,18 C165,8 185,24 200,16 L200,40 L0,40 Z"
                                fill={c.waveFill}
                            />
                        </svg>
                    </div>
                );
            })}
        </section>
    );
}