import { NextResponse } from "next/server";
import crypto from "crypto";
import { getSupabaseAdmin } from "@/lib/supabase";

function generateSlug() {
    return crypto.randomBytes(4).toString("hex"); // e.g., "a1b2c3d4"
}

export async function POST(req: Request) {
    try {
        const supabase = getSupabaseAdmin();
        const body = await req.json();

        const slug = generateSlug();

        // Split inputs and calculated results cleanly for existing columns
        const input_json = {
            currency: body.currency ?? "INR",
            principal: body.principal,
            annualRate: body.annualRate,
            tenureYears: body.tenureYears,
            moratoriumMonths: body.moratoriumMonths,
            processingFeePct: body.processingFeePct,
            forexMarkupPct: body.forexMarkupPct,
            insuranceAddOn: body.insuranceAddOn,
            payInterestInMoratorium: body.payInterestInMoratorium,
        };

        const result_json = {
            totalPaid: body.totalPaid,
            totalInterest: body.totalInterest,
            moratoriumInterest: body.moratoriumInterest,
            processingFee: body.processingFee,
            forexLoss: body.forexLoss,
            hiddenCost: body.hiddenCost,
            interestSavedIfPaidEarly: body.interestSavedIfPaidEarly,
        };

        const { data, error } = await supabase
            .from("shared_reports")
            .insert({
                slug,
                input_json,
                result_json,
                payload: body,
            })
            .select("slug")
            .single();

        if (error) {
            console.error("Supabase share insert error:", error);
            return NextResponse.json(
                { error: "Failed to save shareable report." },
                { status: 500 }
            );
        }

        return NextResponse.json({ slug: data.slug });
    } catch (err) {
        console.error("Share route error:", err);
        return NextResponse.json(
            { error: "Internal server error." },
            { status: 500 }
        );
    }
}