import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const { submissionId } = await request.json();

  if (!submissionId) {
    return NextResponse.json({ error: "缺少 submissionId" }, { status: 400 });
  }

  await prisma.correction.updateMany({
    where: { submissionId, isIgnored: false },
    data: { isConfirmed: true },
  });

  const submission = await prisma.submission.update({
    where: { id: submissionId },
    data: { status: "reviewed" },
    include: {
      student: true,
      corrections: { orderBy: { sortOrder: "asc" } },
    },
  });

  return NextResponse.json(submission);
}
