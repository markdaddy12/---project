import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [studentCount, submissionCount, templateCount] = await Promise.all([
      prisma.student.count(),
      prisma.submission.count(),
      prisma.homeworkTemplate.count(),
    ]);

    return NextResponse.json({
      ok: true,
      database: "connected",
      counts: { students: studentCount, submissions: submissionCount, templates: templateCount },
      config: {
        blob: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
        alibabaApi: Boolean(process.env.OPENAI_API_KEY && process.env.OPENAI_BASE_URL),
        model: process.env.OPENAI_MODEL || "qwen-vl-plus",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "数据库连接失败";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
