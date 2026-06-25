import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const sessions = await prisma.classSession.findMany({
    orderBy: { sessionDate: "desc" },
    take: 30,
    include: {
      _count: { select: { records: true } },
    },
  });
  return NextResponse.json(sessions);
}

export async function POST(request: Request) {
  const body = await request.json();
  const sessionDate = body.sessionDate ? new Date(body.sessionDate) : new Date();
  const topic = body.topic?.trim() || null;
  const notes = body.notes?.trim() || null;

  const students = await prisma.student.findMany();
  if (students.length === 0) {
    return NextResponse.json({ error: "请先添加学生" }, { status: 400 });
  }

  const session = await prisma.classSession.create({
    data: {
      sessionDate,
      topic,
      notes,
      records: {
        create: students.map((s) => ({
          studentId: s.id,
          attendance: "present",
          performance: "good",
        })),
      },
    },
    include: {
      records: { include: { student: true } },
    },
  });

  return NextResponse.json(session, { status: 201 });
}
