import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildClassFeedback } from "@/lib/messages";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;

  const session = await prisma.classSession.findUnique({
    where: { id },
    include: {
      records: {
        include: { student: true },
        orderBy: { student: { name: "asc" } },
      },
    },
  });

  if (!session) {
    return NextResponse.json({ error: "课堂记录不存在" }, { status: 404 });
  }

  return NextResponse.json(session);
}

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  const body = await request.json();

  if (body.records && Array.isArray(body.records)) {
    for (const r of body.records) {
      const parentFeedback = buildClassFeedback({
        studentName: r.studentName,
        topic: body.topic ?? r.topic,
        attendance: r.attendance,
        performance: r.performance,
        classNote: r.classNote,
        sessionDate: new Date(body.sessionDate ?? r.sessionDate ?? Date.now()),
      });

      await prisma.classRecord.update({
        where: { id: r.id },
        data: {
          attendance: r.attendance,
          performance: r.performance,
          classNote: r.classNote ?? null,
          parentFeedback,
        },
      });
    }
  }

  const session = await prisma.classSession.update({
    where: { id },
    data: {
      topic: body.topic,
      notes: body.notes,
      sessionDate: body.sessionDate ? new Date(body.sessionDate) : undefined,
    },
    include: {
      records: {
        include: { student: true },
        orderBy: { student: { name: "asc" } },
      },
    },
  });

  return NextResponse.json(session);
}
