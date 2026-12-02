import { NextResponse } from "next/server";
import { getNextSession } from "@/content/webinar";
import { buildWebinarIcs } from "@/lib/server/webinar-ics";

export const dynamic = "force-dynamic";

export function GET() {
  const next = getNextSession();
  if (!next) {
    return new NextResponse("Datum för nästa tillfälle är inte satt.\n", {
      status: 404,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  }

  return new NextResponse(buildWebinarIcs(next), {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8; method=PUBLISH",
      "Content-Disposition": 'inline; filename="webbinar-nasta.ics"',
      "Cache-Control": "public, max-age=60",
    },
  });
}
