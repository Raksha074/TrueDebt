import type { LoanInput, LoanResult } from "@/types/loan";

function computeEmi(principal: number, annualRate: number, tenureYears: number) {
    const r = annualRate / 12 / 100;
    const n = tenureYears * 12;
    if (n <= 0) return 0;
    if (r === 0) return principal / n;
    return (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
}

export function calculateTrueLoanCost(input: LoanInput): LoanResult {
    const n = input.tenureYears * 12;

    const processingFee = input.principal * (input.processingFeePct / 100);
    const forexLoss = input.principal * (input.forexMarkupPct / 100);

    // Simple interest accrues during moratorium unless paid monthly
    const moratoriumInterest =
        input.principal * (input.annualRate / 100) * (input.moratoriumMonths / 12);

    // Scenario A: Defer interest (capitalized at repayment start)
    const deferredPrincipal = input.principal + moratoriumInterest;
    const deferredEmi = computeEmi(deferredPrincipal, input.annualRate, input.tenureYears);
    const deferredTotalOutflow =
        deferredEmi * n + processingFee + forexLoss + input.insuranceAddOn;

    // Scenario B: Pay simple interest during moratorium (no capitalization)
    const earlyEmi = computeEmi(input.principal, input.annualRate, input.tenureYears);
    const earlyTotalOutflow =
        earlyEmi * n + moratoriumInterest + processingFee + forexLoss + input.insuranceAddOn;

    const interestSavedIfPaidEarly = Math.max(0, deferredTotalOutflow - earlyTotalOutflow);

    const isPayingEarly = input.payInterestInMoratorium;
    const effectivePrincipal = isPayingEarly ? input.principal : deferredPrincipal;
    const monthlyEmi = isPayingEarly ? earlyEmi : deferredEmi;
    const totalPaid = isPayingEarly ? earlyTotalOutflow : deferredTotalOutflow;
    const totalInterest = isPayingEarly
        ? earlyEmi * n + moratoriumInterest - input.principal
        : deferredEmi * n - input.principal;

    const hiddenCost = processingFee + forexLoss + input.insuranceAddOn + moratoriumInterest;

    // Rule of thumb: keep EMI under ~30% of net monthly income
    const recommendedMonthlySalary = monthlyEmi / 0.3;

    return {
        monthlyEmi: Math.round(monthlyEmi),
        totalPaid: Math.round(totalPaid),
        totalInterest: Math.round(totalInterest),
        moratoriumInterest: Math.round(moratoriumInterest),
        hiddenCost: Math.round(hiddenCost),
        effectivePrincipal: Math.round(effectivePrincipal),
        recommendedMonthlySalary: Math.round(recommendedMonthlySalary),
        interestSavedIfPaidEarly: Math.round(interestSavedIfPaidEarly),
        processingFee: Math.round(processingFee),
        forexLoss: Math.round(forexLoss),
    };
}