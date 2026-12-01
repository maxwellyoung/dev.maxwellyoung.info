import { NextResponse } from "next/server";
import { canonFeed } from "@/lib/canonFeed";
import { buildPublicCanonPayload } from "@/lib/canonPublicPayload";

export const dynamic = "force-static";

export function GET() {
  return NextResponse.json(buildPublicCanonPayload(canonFeed), {
    headers: {
      "Cache-Control":
        "public, max-age=300, s-maxage=300, stale-while-revalidate=3600",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
