"use client";

export default function ComparisonToggle({
    payInterestInMoratorium,
    onToggle,
}: {
    payInterestInMoratorium: boolean;
    onToggle: (value: boolean) => void;
}) {
    return (
        <div className="inline-flex rounded-xl border border-zinc-800 bg-zinc-900 p-1">
            <button
                onClick={() => onToggle(false)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${!payInterestInMoratorium
                        ? "bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
            >
                Defer Interest
            </button>
            <button
                onClick={() => onToggle(true)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${payInterestInMoratorium
                        ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
            >
                Pay During Study
            </button>
        </div>
    );
}