export type Currency = "INR" | "USD" | "EUR" | "GBP" | "CAD" | "AUD";

export interface LoanInput {
    principal: number;
    annualRate: number;
    tenureYears: number;
    moratoriumMonths: number;
    processingFeePct: number;
    forexMarkupPct: number;
    insuranceAddOn: number;
    payInterestInMoratorium: boolean;
}

export interface LoanResult {
    monthlyEmi: number;
    totalPaid: number;
    totalInterest: number;
    moratoriumInterest: number;
    hiddenCost: number;
    effectivePrincipal: number;
    recommendedMonthlySalary: number;
    interestSavedIfPaidEarly: number;
    processingFee: number;
    forexLoss: number;
}

export interface AuditReport {
    lender: string | null;
    principal_amount: number | null;
    interest_rate_pct: number | null;
    rate_type: "fixed" | "floating" | "unknown";
    processing_fee_pct: number | null;
    moratorium_months: number | null;
    red_flags: {
        clause: string;
        why_it_matters: string;
    }[];
    negotiation_tips: string[];
}