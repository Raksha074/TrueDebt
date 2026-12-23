"use client";

import { formatCompact, formatMoney } from "@/lib/format";
import type { Currency, LoanInput } from "@/types/loan";

interface LoanInputsProps {
    input: LoanInput;
    currency: Currency;
    onChange: <K extends keyof LoanInput>(key: K, value: LoanInput[K]) => void;
}

export default function LoanInputs({ input, currency, onChange }: LoanInputsProps) {
    return (
        <div className="space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
            <h2 className="text-base font-semibold text-white">Loan Parameters</h2>

            <SliderField
                label="Loan Amount"
                valueDisplay={formatCompact(input.principal, currency)}
                min={500000}
                max={15000000}
                step={100000}
                value={input.principal}
                onChange={(v) => onChange("principal", v)}
            />
            <SliderField
                label="Annual Interest Rate"
                valueDisplay={`${input.annualRate}%`}
                min={5}
                max={18}
                step={0.1}
                value={input.annualRate}
                onChange={(v) => onChange("annualRate", v)}
            />
            <SliderField
                label="Repayment Tenure"
                valueDisplay={`${input.tenureYears} yrs`}
                min={3}
                max={20}
                step={1}
                value={input.tenureYears}
                onChange={(v) => onChange("tenureYears", v)}
            />
            <SliderField
                label="Moratorium (Study + Grace)"
                valueDisplay={`${input.moratoriumMonths} mo`}
                min={0}
                max={48}
                step={3}
                value={input.moratoriumMonths}
                onChange={(v) => onChange("moratoriumMonths", v)}
            />
            <SliderField
                label="Processing Fee"
                valueDisplay={`${input.processingFeePct}%`}
                min={0}
                max={5}
                step={0.1}
                value={input.processingFeePct}
                onChange={(v) => onChange("processingFeePct", v)}
            />
            <SliderField
                label="Forex Markup"
                valueDisplay={`${input.forexMarkupPct}%`}
                min={0}
                max={5}
                step={0.1}
                value={input.forexMarkupPct}
                onChange={(v) => onChange("forexMarkupPct", v)}
            />
            <SliderField
                label="Insurance Add-on"
                valueDisplay={formatMoney(input.insuranceAddOn, currency)}
                min={0}
                max={250000}
                step={5000}
                value={input.insuranceAddOn}
                onChange={(v) => onChange("insuranceAddOn", v)}
            />
        </div>
    );
}

function SliderField({
    label,
    valueDisplay,
    min,
    max,
    step,
    value,
    onChange,
}: {
    label: string;
    valueDisplay: string;
    min: number;
    max: number;
    step: number;
    value: number;
    onChange: (val: number) => void;
}) {
    return (
        <div>
            <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="text-zinc-300">{label}</span>
                <span className="font-semibold text-emerald-400">{valueDisplay}</span>
            </div>
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-zinc-800 accent-emerald-400"
            />
        </div>
    );
}