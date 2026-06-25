import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateWeeklyReportContent } from "@/lib/reports";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const studentId = searchParams.get("studentId");

  const reports = await prisma.weeklyReport.findMany({
    where: studentId ? { studentId } : undefined,
    orderBy: { createdAt: "desc" },
    take: 20,
    include: { student: true },
  });

  return NextResponse.json(reports);
}

export async function POST(request: Request) {
  const body = await request.json();
  const studentId = body.studentId;
  const startDate = new Date(body.startDate);
  const endDate = new Date(body.endDate);
  endDate.setHours(23, 59, 59, 999);

  if (!studentId || !body.startDate || !body.endDate) {
    return NextResponse.json({ error: "请选择学生和日期范围" }, { status: 400 });
  }

  const content = await generateWeeklyReportContent(studentId, startDate, endDate);

  const report = await prisma.weeklyReport.create({
    data: { studentId, startDate, endDate, content },
    include: { student: true },
  });

  return NextResponse.json(report, { status: 201 });
}
