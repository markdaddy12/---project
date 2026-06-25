import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { gradeHomeworkImage } from "@/lib/grading";
import { HomeworkType } from "@/lib/constants";
import { loadImageForGrading } from "@/lib/image-storage";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;

  const submission = await prisma.submission.findUnique({
    where: { id },
    include: {
      student: true,
      corrections: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!submission) {
    return NextResponse.json({ error: "作业不存在" }, { status: 404 });
  }

  return NextResponse.json(submission);
}

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  const body = await request.json();

  const submission = await prisma.submission.findUnique({ where: { id } });
  if (!submission) {
    return NextResponse.json({ error: "作业不存在" }, { status: 404 });
  }

  const updated = await prisma.submission.update({
    where: { id },
    data: {
      summary: body.summary ?? submission.summary,
      parentReport: body.parentReport ?? submission.parentReport,
      status: body.status ?? submission.status,
    },
    include: {
      student: true,
      corrections: { orderBy: { sortOrder: "asc" } },
    },
  });

  return NextResponse.json(updated);
}

export async function POST(request: Request, { params }: Params) {
  const { id } = await params;
  const { action } = await request.json();

  if (action !== "regrade") {
    return NextResponse.json({ error: "未知操作" }, { status: 400 });
  }

  const submission = await prisma.submission.findUnique({
    where: { id },
    include: { student: true },
  });

  if (!submission) {
    return NextResponse.json({ error: "作业不存在" }, { status: 404 });
  }

  const { base64, mimeType } = await loadImageForGrading({
    imagePath: submission.imagePath,
    imageData: submission.imageData,
    imageMime: submission.imageMime,
  });

  await prisma.submission.update({
    where: { id },
    data: { status: "grading" },
  });

  await prisma.correction.deleteMany({ where: { submissionId: id } });

  try {
    const result = await gradeHomeworkImage(
      base64,
      mimeType,
      submission.homeworkType as HomeworkType,
      submission.student.name
    );

    await prisma.correction.createMany({
      data: result.corrections.map((c, index) => ({
        submissionId: id,
        questionRef: c.questionRef ?? null,
        originalText: c.originalText,
        studentAnswer: c.studentAnswer ?? null,
        correctAnswer: c.correctAnswer ?? null,
        errorType: c.errorType,
        explanation: c.explanation,
        sortOrder: index,
      })),
    });

    const updated = await prisma.submission.update({
      where: { id },
      data: {
        recognizedText: result.recognizedText,
        summary: result.summary,
        parentReport: result.parentReport,
        status: "pending",
      },
      include: {
        student: true,
        corrections: { orderBy: { sortOrder: "asc" } },
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    await prisma.submission.update({
      where: { id },
      data: { status: "failed" },
    });
    const message = error instanceof Error ? error.message : "重新批改失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
