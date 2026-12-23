import type { Currency } from "@/types/loan";

export interface FxRatesResponse {
    base: string;
    updated: string;
    rates: Record<Currency, number>;
}

const FALLBACK_RATES: Record<Currency, number> = {
    USD: 1,
    INR: 84,
    EUR: 0.92,
    GBP: 0.79,
    CAD: 1.38,
    AUD: 1.52,
};

export async function fetchFxRates(): Promise<Record<Currency, number>> {
    try {
        const res = await fetch("/api/fx");
        if (!res.ok) return FALLBACK_RATES;
        const data = (await res.json()) as FxRatesResponse;
        return data.rates ?? FALLBACK_RATES;
    } catch {
        return FALLBACK_RATES;
    }
}

export function convertCurrency(
    amount: number,
    from: Currency,
    to: Currency,
    rates: Record<Currency, number>
): number {
    if (from === to) return amount;
    const inUsd = amount / (rates[from] || 1);
    return inUsd * (rates[to] || 1);
}