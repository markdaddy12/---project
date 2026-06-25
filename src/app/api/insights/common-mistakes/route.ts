import { NextResponse } from "next/server";
import { getClassCommonMistakes } from "@/lib/insights";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const days = Number(searchParams.get("days") || 7);

  const since = new Date();
  since.setDate(since.getDate() - days);
  since.setHours(0, 0, 0, 0);

  const insights = await getClassCommonMistakes(since);
  return NextResponse.json({ since, days, insights });
}
