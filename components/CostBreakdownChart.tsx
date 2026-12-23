"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { formatCompact, formatMoney } from "@/lib/format";
import type { Currency } from "@/types/loan";

export interface BreakdownItem {
    name: string;
    value: number;
    color: string;
}

export default function CostBreakdownChart({
    data,
    currency,
}: {
    data: BreakdownItem[];
    currency: Currency;
}) {
    const total = data.reduce((sum, item) => sum + item.value, 0);

    return (
        <div className="rounded-2xl border border-white/10 bg-zinc-900/50 p-6 backdrop-blur-xl">
            <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold text-white">Total Repayment Breakdown</h2>
                <span className="rounded-full border border-white/10 bg-zinc-800/70 px-2.5 py-0.5 text-[11px] text-zinc-300">
                    Interactive
                </span>
            </div>

            <div className="grid items-center gap-6 sm:grid-cols-2">
                <div className="relative h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                dataKey="value"
                                nameKey="name"
                                innerRadius={64}
                                outerRadius={92}
                                paddingAngle={4}
                                stroke="none"
                            >
                                {data.map((entry) => (
                                    <Cell key={entry.name} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip
                                formatter={(value) => formatMoney(Number(value ?? 0), currency)}
                                contentStyle={{
                                    backgroundColor: "#09090b",
                                    border: "1px solid rgba(255,255,255,0.12)",
                                    borderRadius: "10px",
                                    color: "#f4f4f5",
                                }}
                            />
                        </PieChart>
                    </ResponsiveContainer>

                    {/* Center label inside donut */}
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="text-[10px] uppercase tracking-widest text-zinc-400">
                            Total Outflow
                        </span>
                        <span className="mt-0.5 text-xl font-bold text-white">
                            {formatCompact(total, currency)}
                        </span>
                    </div>
                </div>

                <div className="space-y-3">
                    {data.map((item) => {
                        const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
                        return (
                            <div
                                key={item.name}
                                className="flex items-center justify-between rounded-xl border border-white/5 bg-zinc-950/50 px-3.5 py-2.5 text-sm"
                            >
                                <div className="flex items-center gap-2.5">
                                    <span
                                        className="h-2.5 w-2.5 rounded-full"
                                        style={{ backgroundColor: item.color, boxShadow: `0 0 8px ${item.color}` }}
                                    />
                                    <span className="text-zinc-300">{item.name}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="rounded-md bg-zinc-800/80 px-1.5 py-0.5 text-[11px] text-zinc-400">
                                        {pct}%
                                    </span>
                                    <span className="font-semibold text-white">
                                        {formatCompact(item.value, currency)}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}