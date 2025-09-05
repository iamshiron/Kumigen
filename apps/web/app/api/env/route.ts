import { NextRequest, NextResponse } from "next/server";

export function GET(req: NextRequest) {
    return new Response(JSON.stringify({ env: process.env }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
    });
}
