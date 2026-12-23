import { NextResponse } from "next/server";
import crypto from "crypto";
import { getSupabaseAdmin } from "@/lib/supabase";

const RATE_LIMIT_MAX = 5; // per IP per hour

function getClientIp(req: Request) {
    const forwarded = req.headers.get("x-forwarded-for");
    if (forwarded) return forwarded.split(",")[0].trim();
    return req.headers.get("x-real-ip") || "unknown";
}

function hashIp(ip: string) {
    return crypto.createHash("sha256").update(ip).digest("hex");
}

export async function POST(req: Request) {
    try {
        const supabase = getSupabaseAdmin();
        const ip = getClientIp(req);
        const ipHash = hashIp(ip);

        // Rate limiting check (last 1 hour)
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
        const { count, error: countError } = await supabase
            .from("api_usage_logs")
            .select("*", { count: "exact", head: true })
            .eq("ip_hash", ipHash)
            .eq("endpoint", "/api/analyze")
            .gte("created_at", oneHourAgo);

        if (!countError && (count ?? 0) >= RATE_LIMIT_MAX) {
            return NextResponse.json(
                {
                    error:
                        "Rate limit reached (5 PDF audits per hour). Please try again later.",
                },
                { status: 429 }
            );
        }

        const body = await req.json();
        const text = typeof body?.text === "string" ? body.text.trim() : "";

        if (!text || text.length < 30) {
            return NextResponse.json(
                { error: "Extracted PDF text is too short to analyze." },
                { status: 400 }
            );
        }

        const apiKey = process.env.OPENROUTER_API_KEY;
        if (!apiKey) {
            return NextResponse.json(
                { error: "Missing OPENROUTER_API_KEY on server." },
                { status: 500 }
            );
        }

        // Call OpenRouter API
        const aiRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${apiKey}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                model: "openrouter/free",
                temperature: 0,
                response_format: { type: "json_object" },
                messages: [
                    {
                        role: "system",
                        content:
                            "You are an expert education loan auditor. Analyze the provided sanction letter text and return ONLY valid JSON with this exact shape: " +
                            '{"risk_score": number (0-100), "summary": string, "red_flags": [{"title": string, "severity": "high" | "medium" | "low", "explanation": string}], "questions_to_ask": [string]}. ' +
                            "Focus on floating rate spreads, moratorium compounding, processing fees, forex markups, mandatory insurance, and prepayment penalties.",
                    },
                    {
                        role: "user",
                        content: `Analyze this education loan sanction letter:\n\n${text.slice(
                            0,
                            15000
                        )}`,
                    },
                ],
            }),
        });

        if (!aiRes.ok) {
            const errText = await aiRes.text();
            console.error("OpenRouter error:", errText);
            return NextResponse.json(
                { error: "AI analysis service failed. Please try again." },
                { status: 502 }
            );
        }

        const aiData = await aiRes.json();
        const rawContent: string = aiData?.choices?.[0]?.message?.content || "{}";

        // Safely strip markdown code fences if the model wraps JSON in ```json ... ```
        const cleaned = rawContent
            .replace(/^```(?:json)?\s*/i, "")
            .replace(/\s*```$/i, "")
            .trim();

        let parsedReport: Record<string, unknown> = {};
        try {
            parsedReport = JSON.parse(cleaned);
        } catch {
            console.error("Failed to parse AI JSON:", cleaned);
            return NextResponse.json(
                { error: "AI returned an invalid report format. Please try again." },
                { status: 502 }
            );
        }

        // Normalize keys so UI & database always get consistent snake_case fields
        const normalizedReport = {
            ...parsedReport,
            risk_score:
                typeof parsedReport.risk_score === "number"
                    ? parsedReport.risk_score
                    : typeof parsedReport.riskScore === "number"
                        ? parsedReport.riskScore
                        : 0,
            summary:
                typeof parsedReport.summary === "string"
                    ? parsedReport.summary
                    : "Review the detected clauses below before signing.",
            red_flags: Array.isArray(parsedReport.red_flags)
                ? parsedReport.red_flags
                : Array.isArray(parsedReport.redFlags)
                    ? parsedReport.redFlags
                    : [],
            questions_to_ask: Array.isArray(parsedReport.questions_to_ask)
                ? parsedReport.questions_to_ask
                : Array.isArray(parsedReport.questionsToAskBank)
                    ? parsedReport.questionsToAskBank
                    : Array.isArray(parsedReport.questionsToAsk)
                        ? parsedReport.questionsToAsk
                        : [],
        };

        // Log usage for rate limiting
        await supabase.from("api_usage_logs").insert({
            ip_hash: ipHash,
            endpoint: "/api/analyze",
        });

        return NextResponse.json(normalizedReport);
    } catch (err) {
        console.error("Analyze route error:", err);
        return NextResponse.json(
            { error: "Internal server error during analysis." },
            { status: 500 }
        );
    }
}