import { NextResponse } from "next/server";

export async function GET() {
    try {
        const res = await fetch("[https://open.er-api.com/v6/latest/USD](https://open.er-api.com/v6/latest/USD)", {
            next: { revalidate: 3600 },
        });
        if (!res.ok) {
            return NextResponse.json(
                { error: "Failed to fetch live FX rates" },
                { status: 502 }
            );
        }
        const data = await res.json();
        return NextResponse.json({
            base: data.base_code,
            updated: data.time_last_update_utc,
            rates: {
                USD: 1,
                INR: data.rates?.INR ?? 84,
                EUR: data.rates?.EUR ?? 0.92,
                GBP: data.rates?.GBP ?? 0.79,
                CAD: data.rates?.CAD ?? 1.38,
                AUD: data.rates?.AUD ?? 1.52,
            },
        });
    } catch {
        return NextResponse.json(
            { error: "FX service unavailable" },
            { status: 500 }
        );
    }
}