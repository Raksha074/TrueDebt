"use client";

import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";
import { formatCompact, formatMoney } from "@/lib/format";
import type { Currency } from "@/types/loan";

interface TimelinePoint {
    year: string;
    balance: number;
}

export default function RepaymentTimeline({
    effectivePrincipal,
    annualRate,
    tenureYears,
    monthlyEmi,
    currency,
}: {
    effectivePrincipal: number;
    annualRate: number;
    tenureYears: number;
    monthlyEmi: number;
    currency: Currency;
}) {
    const data: TimelinePoint[] = [];
    const r = annualRate / 12 / 100;
    let balance = effectivePrincipal;

    data.push({ year: "Start", balance: Math.round(balance) });

    for (let yr = 1; yr <= tenureYears; yr++) {
        for (let m = 0; m < 12; m++) {
            const interest = balance * r;
            const principalPaid = monthlyEmi - interest;
            balance = Math.max(0, balance - principalPaid);
        }
        data.push({ year: `Yr ${yr}`, balance: Math.round(balance) });
    }

    return (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
            <h2 className="mb-4 text-base font-semibold text-white">Remaining Balance Timeline</h2>
            <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                        <XAxis dataKey="year" stroke="#a1a1aa" fontSize={12} tickLine={false} />
                        <YAxis
                            stroke="#a1a1aa"
                            fontSize={12}
                            tickLine={false}
                            tickFormatter={(v) => formatCompact(v, currency)}
                        />
                        <Tooltip
                            formatter={(value) => formatMoney(Number(value ?? 0), currency)}
                            contentStyle={{
                                backgroundColor: "#18181b",
                                border: "1px solid #27272a",
                                borderRadius: "8px",
                                color: "#f4f4f5",
                            }}
                        />
                        <Area
                            type="monotone"
                            dataKey="balance"
                            stroke="#10b981"
                            fill="#10b981"
                            fillOpacity={0.15}
                            strokeWidth={2}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}