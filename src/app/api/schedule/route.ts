import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const schedules = await prisma.classSchedule.findMany({
    where: { isActive: true },
    orderBy: { dayOfWeek: "asc" },
  });
  return NextResponse.json(schedules);
}

export async function POST(request: Request) {
  const body = await request.json();

  const schedule = await prisma.classSchedule.create({
    data: {
      dayOfWeek: Number(body.dayOfWeek),
      startTime: body.startTime,
      endTime: body.endTime || null,
      label: body.label?.trim() || null,
      isActive: true,
    },
  });

  return NextResponse.json(schedule, { status: 201 });
}
