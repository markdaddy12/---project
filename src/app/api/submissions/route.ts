import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { gradeHomeworkImage } from "@/lib/grading";
import { saveUploadedImage, saveFromBlobUrl } from "@/lib/upload";
import { HomeworkType } from "@/lib/constants";

export const runtime = "nodejs";
export const maxDuration = 60;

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

async function processSubmission(
  studentId: string,
  homeworkType: HomeworkType,
  assignmentId: string | null,
  saved: Awaited<ReturnType<typeof saveUploadedImage>>
) {
  const student = await prisma.student.findUnique({ where: { id: studentId } });
  if (!student) {
    return NextResponse.json({ error: "学生不存在" }, { status: 404 });
  }

  const submission = await prisma.submission.create({
    data: {
      studentId,
      homeworkType,
      assignmentId,
      imagePath: saved.imagePath,
      imageData: saved.imageData,
      imageMime: saved.imageMime,
      status: "grading",
    },
  });

  try {
    const result = await gradeHomeworkImage(
      saved.base64,
      saved.mimeType,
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
    const gradeMessage =
      gradeError instanceof Error ? gradeError.message : "AI 批改失败";

    const updated = await prisma.submission.update({
      where: { id: submission.id },
      data: {
        status: "failed",
        summary: `图片已保存，但 AI 批改失败：${gradeMessage}`,
        parentReport: `作业已收到，老师将手动批改后反馈给您。`,
      },
      include: {
        student: true,
        corrections: { orderBy: { sortOrder: "asc" } },
      },
    });

    return NextResponse.json(updated, { status: 201 });
  }
}

export async function POST(request: Request) {
  let step = "init";

  try {
    const contentType = request.headers.get("content-type") || "";

    // 客户端直传 Blob 后，只传 URL（无大小限制，推荐 Vercel 使用）
    if (contentType.includes("application/json")) {
      step = "parse-json";
      const body = await request.json();
      const studentId = body.studentId as string;
      const homeworkType = body.homeworkType as HomeworkType;
      const imageUrl = body.imageUrl as string;
      const assignmentId = body.assignmentId?.trim() || null;

      if (!studentId || !homeworkType || !imageUrl) {
        return NextResponse.json({ error: "参数不完整" }, { status: 400 });
      }

      step = "load-blob-url";
      const saved = await saveFromBlobUrl(imageUrl);
      return processSubmission(studentId, homeworkType, assignmentId, saved);
    }

    // 传统 FormData（本地开发）
    step = "parse-form";
    const formData = await request.formData();
    const studentId = formData.get("studentId") as string;
    const homeworkType = formData.get("homeworkType") as HomeworkType;
    const rawAssignmentId = formData.get("assignmentId") as string | null;
    const assignmentId = rawAssignmentId?.trim() ? rawAssignmentId.trim() : null;
    const file = formData.get("image") as File | null;

    if (!studentId || !homeworkType || !file || file.size === 0) {
      return NextResponse.json(
        { error: "请选择学生、作业类型并上传图片" },
        { status: 400 }
      );
    }

    step = "save-image";
    const saved = await saveUploadedImage(file);
    return processSubmission(studentId, homeworkType, assignmentId, saved);
  } catch (error) {
    console.error(`[POST /api/submissions] step=${step}`, error);
    const detail = error instanceof Error ? error.message : "上传失败";
    return NextResponse.json(
      { error: `上传失败（${step}）：${detail}` },
      { status: 500 }
    );
  }
}
