import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const assignments = await prisma.homeworkAssignment.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      students: { include: { student: true } },
      submissions: { select: { studentId: true } },
      template: true,
    },
  });

  const allStudents = await prisma.student.findMany();

  const result = assignments.map((a) => {
    const expectedIds =
      a.students.length > 0
        ? a.students.map((s) => s.studentId)
        : allStudents.map((s) => s.id);

    const submittedIds = new Set(a.submissions.map((s) => s.studentId));
    const pending = expectedIds.filter((id) => !submittedIds.has(id));

    return {
      ...a,
      expectedCount: expectedIds.length,
      submittedCount: submittedIds.size,
      pendingStudentIds: pending,
    };
  });

  return NextResponse.json(result);
}

export async function POST(request: Request) {
  const body = await request.json();
  const title = body.title?.trim();
  const homeworkType = body.homeworkType;
  const description = body.description?.trim() || null;
  const gradingPoints = body.gradingPoints?.trim() || null;
  const templateId = body.templateId || null;
  const studentIds: string[] = body.studentIds || [];
  const dueDate = body.dueDate ? new Date(body.dueDate) : null;

  if (!title || !homeworkType) {
    return NextResponse.json({ error: "请填写作业标题和类型" }, { status: 400 });
  }

  const assignment = await prisma.homeworkAssignment.create({
    data: {
      title,
      homeworkType,
      description,
      gradingPoints,
      templateId,
      dueDate,
      students:
        studentIds.length > 0
          ? {
              create: studentIds.map((studentId: string) => ({ studentId })),
            }
          : undefined,
    },
    include: {
      students: { include: { student: true } },
      template: true,
    },
  });

  return NextResponse.json(assignment, { status: 201 });
}
