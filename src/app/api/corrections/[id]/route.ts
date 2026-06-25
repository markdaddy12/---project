import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  const body = await request.json();

  const correction = await prisma.correction.findUnique({ where: { id } });
  if (!correction) {
    return NextResponse.json({ error: "错题不存在" }, { status: 404 });
  }

  const updated = await prisma.correction.update({
    where: { id },
    data: {
      teacherFeedback: body.teacherFeedback ?? correction.teacherFeedback,
      explanation: body.explanation ?? correction.explanation,
      correctAnswer: body.correctAnswer ?? correction.correctAnswer,
      errorType: body.errorType ?? correction.errorType,
      isConfirmed: body.isConfirmed ?? correction.isConfirmed,
      isIgnored: body.isIgnored ?? correction.isIgnored,
    },
  });

  return NextResponse.json(updated);
}
