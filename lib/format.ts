import type { Currency } from "@/types/loan";

const LOCALE_MAP: Record<Currency, string> = {
    INR: "en-IN",
    USD: "en-US",
    EUR: "de-DE",
    GBP: "en-GB",
    CAD: "en-CA",
    AUD: "en-AU",
};

export function formatMoney(amount: number, currency: Currency = "INR"): string {
    return new Intl.NumberFormat(LOCALE_MAP[currency], {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
    }).format(Math.round(amount));
}

export function formatCompact(amount: number, currency: Currency = "INR"): string {
    if (currency === "INR") {
        if (amount >= 1e7) return `₹${(amount / 1e7).toFixed(2)} Cr`;
        if (amount >= 1e5) return `₹${(amount / 1e5).toFixed(2)} L`;
        return formatMoney(amount, "INR");
    }
    return new Intl.NumberFormat(LOCALE_MAP[currency], {
        style: "currency",
        currency,
        notation: "compact",
        maximumFractionDigits: 1,
    }).format(amount);
}