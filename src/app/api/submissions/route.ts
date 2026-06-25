import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { gradeHomeworkImage } from "@/lib/grading";
import { saveUploadedImage } from "@/lib/upload";
import { HomeworkType } from "@/lib/constants";

export async function GET() {
  const submissions = await prisma.submission.findMany({
    orderBy: { createdAt: "desc" },
    take: 20,
    include: {
      student: true,
      _count: { select: { corrections: true } },
    },
  });
  return NextResponse.json(submissions);
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const studentId = formData.get("studentId") as string;
    const homeworkType = formData.get("homeworkType") as HomeworkType;
    const assignmentId = (formData.get("assignmentId") as string) || null;
    const file = formData.get("image") as File | null;

    if (!studentId || !homeworkType || !file) {
      return NextResponse.json(
        { error: "请选择学生、作业类型并上传图片" },
        { status: 400 }
      );
    }

    const student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student) {
      return NextResponse.json({ error: "学生不存在" }, { status: 404 });
    }

    const { imagePath, base64, mimeType } = await saveUploadedImage(file);

    const submission = await prisma.submission.create({
      data: {
        studentId,
        homeworkType,
        assignmentId,
        imagePath,
        status: "grading",
      },
    });

    try {
      const result = await gradeHomeworkImage(
        base64,
        mimeType,
        homeworkType,
        student.name
      );

      await prisma.correction.createMany({
        data: result.corrections.map((c, index) => ({
          submissionId: submission.id,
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
        where: { id: submission.id },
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

      return NextResponse.json(updated, { status: 201 });
    } catch (gradeError) {
      await prisma.submission.update({
        where: { id: submission.id },
        data: { status: "failed" },
      });
      throw gradeError;
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "上传批改失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
