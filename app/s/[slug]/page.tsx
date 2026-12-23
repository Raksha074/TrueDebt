import { notFound } from "next/navigation";
import Link from "next/link";
import { getSupabaseAdmin } from "@/lib/supabase";
import { ArrowLeft, Share2, Building2 } from "lucide-react";

export const dynamic = "force-dynamic";

function formatLabel(key: string) {
    return key
        .replace(/_/g, " ")
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/\bPct\b/i, "(%)")
        .trim();
}

function formatValue(key: string, value: unknown, currency = "INR") {
    if (typeof value === "boolean") return value ? "Yes" : "No";
    if (typeof value === "object" && value !== null) {
        return JSON.stringify(value);
    }
    if (typeof value !== "number") return String(value ?? "—");

    if (/rate|pct/i.test(key)) return `${value}%`;
    if (/years/i.test(key)) return `${value} yrs`;
    if (/months/i.test(key)) return `${value} mos`;

    return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
    }).format(value);
}

export default async function SharedReportPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
        .from("shared_reports")
        .select("slug, payload, created_at")
        .eq("slug", slug)
        .single();

    if (error || !data) {
        notFound();
    }

    const payload = (data.payload || {}) as Record<string, unknown>;
    const currency = typeof payload.currency === "string" ? payload.currency : "INR";
    const bankName =
        typeof payload.bankName === "string" && payload.bankName.trim()
            ? payload.bankName.trim()
            : "Custom / Demo Estimate";

    const displayEntries = Object.entries(payload).filter(
        ([key]) => key !== "bankName"
    );

    return (
        <main className="mx-auto min-h-screen max-w-3xl px-4 py-12 text-white">
            <div className="mb-6 flex items-center justify-between">
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 text-sm text-slate-300 transition hover:text-white"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to TrueDebt
                </Link>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/20 bg-teal-400/10 px-3 py-1 text-xs font-medium text-teal-300">
                    <Share2 className="h-3.5 w-3.5" />
                    Shared Report
                </span>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl sm:p-8">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
                    <Building2 className="h-3.5 w-3.5 text-teal-300" />
                    <span>Loan Reality Snapshot</span>
                </div>

                <h1 className="mt-3 text-2xl font-bold sm:text-3xl">{bankName}</h1>
                <p className="mt-1 text-xs text-slate-400">
                    Report ID: <span className="font-mono text-slate-200">{data.slug}</span>{" "}
                    • Saved on {new Date(data.created_at).toLocaleDateString()}
                </p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    {displayEntries.map(([key, value]) => (
                        <div
                            key={key}
                            className="rounded-2xl border border-white/10 bg-black/20 p-4"
                        >
                            <div className="text-xs uppercase tracking-wider text-slate-400">
                                {formatLabel(key)}
                            </div>
                            <div className="mt-1 break-words text-sm font-semibold text-white">
                                {formatValue(key, value, currency)}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </main>
    );
}