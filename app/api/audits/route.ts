import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";

// GET: Fetch saved audits for a browser session
export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const sessionId = searchParams.get("sessionId");

        if (!sessionId) {
            return NextResponse.json({ audits: [] });
        }

        const supabase = getSupabaseAdmin();
        const { data, error } = await supabase
            .from("audit_reports")
            .select("id, bank_name, file_name, report_json, created_at")
            .eq("session_id", sessionId)
            .order("created_at", { ascending: false })
            .limit(10);

        if (error) {
            console.error("Supabase fetch audits error:", error);
            return NextResponse.json(
                { error: "Failed to load saved audits." },
                { status: 500 }
            );
        }

        return NextResponse.json({ audits: data || [] });
    } catch (err) {
        console.error("Audits GET error:", err);
        return NextResponse.json(
            { error: "Internal server error." },
            { status: 500 }
        );
    }
}

// POST: Save a new PDF audit report
export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { sessionId, bankName, fileName, report } = body;

        if (!sessionId || !report) {
            return NextResponse.json(
                { error: "Missing sessionId or report data." },
                { status: 400 }
            );
        }

        const supabase = getSupabaseAdmin();
        const { data, error } = await supabase
            .from("audit_reports")
            .insert({
                session_id: sessionId,
                bank_name:
                    typeof bankName === "string" && bankName.trim()
                        ? bankName.trim()
                        : "Bank Offer",
                file_name: fileName || null,
                report_json: report,
            })
            .select("id, bank_name, file_name, report_json, created_at")
            .single();

        if (error) {
            console.error("Supabase save audit error:", error);
            return NextResponse.json(
                { error: "Failed to save audit report." },
                { status: 500 }
            );
        }

        return NextResponse.json({ audit: data });
    } catch (err) {
        console.error("Audits POST error:", err);
        return NextResponse.json(
            { error: "Internal server error." },
            { status: 500 }
        );
    }
}

// DELETE: Remove a saved audit by id + sessionId
export async function DELETE(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get("id");
        const sessionId = searchParams.get("sessionId");

        if (!id || !sessionId) {
            return NextResponse.json(
                { error: "Missing id or sessionId." },
                { status: 400 }
            );
        }

        const supabase = getSupabaseAdmin();
        const { error } = await supabase
            .from("audit_reports")
            .delete()
            .eq("id", id)
            .eq("session_id", sessionId);

        if (error) {
            console.error("Supabase delete audit error:", error);
            return NextResponse.json(
                { error: "Failed to delete audit." },
                { status: 500 }
            );
        }

        return NextResponse.json({ deleted: true });
    } catch (err) {
        console.error("Audits DELETE error:", err);
        return NextResponse.json(
            { error: "Internal server error." },
            { status: 500 }
        );
    }
}