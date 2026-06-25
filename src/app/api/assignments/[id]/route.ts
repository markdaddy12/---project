import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { buildBatchReminderMessage, buildReminderMessage } from "@/lib/messages";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;

  const assignment = await prisma.homeworkAssignment.findUnique({
    where: { id },
    include: {
      students: { include: { student: true } },
      submissions: {
        include: {
          student: true,
          _count: { select: { corrections: true } },
        },
      },
      template: true,
    },
  });

  if (!assignment) {
    return NextResponse.json({ error: "作业不存在" }, { status: 404 });
  }

  const allStudents = await prisma.student.findMany({ orderBy: { name: "asc" } });
  const expectedStudents =
    assignment.students.length > 0
      ? assignment.students.map((s) => s.student)
      : allStudents;

  const submittedMap = new Map(
    assignment.submissions.map((s) => [s.studentId, s])
  );

  const studentStatus = expectedStudents.map((student) => {
    const submission = submittedMap.get(student.id);
    const assignmentStudent = assignment.students.find(
      (s) => s.studentId === student.id
    );
    return {
      student,
      submitted: !!submission,
      submission,
      remindedAt: assignmentStudent?.remindedAt ?? null,
    };
  });

  const pending = studentStatus.filter((s) => !s.submitted);

  return NextResponse.json({
    assignment,
    studentStatus,
    pendingCount: pending.length,
    submittedCount: studentStatus.length - pending.length,
  });
}

export async function POST(request: Request, { params }: Params) {
  const { id } = await params;
  const body = await request.json();

  const assignment = await prisma.homeworkAssignment.findUnique({
    where: { id },
    include: {
      students: { include: { student: true } },
      submissions: true,
    },
  });

  if (!assignment) {
    return NextResponse.json({ error: "作业不存在" }, { status: 404 });
  }

  if (body.action === "remind") {
    const allStudents = await prisma.student.findMany();
    const expected =
      assignment.students.length > 0
        ? assignment.students.map((s) => s.student)
        : allStudents;

    const submittedIds = new Set(assignment.submissions.map((s) => s.studentId));
    const pending = expected.filter((s) => !submittedIds.has(s.id));

    if (pending.length === 0) {
      return NextResponse.json({ message: "全部已交", text: "" });
    }

    const text =
      body.studentId
        ? buildReminderMessage({
            studentName: pending.find((s) => s.id === body.studentId)?.name ?? "",
            assignmentTitle: assignment.title,
            dueDate: assignment.dueDate,
          })
        : buildBatchReminderMessage(
            pending.map((s) => s.name),
            assignment.title
          );

    if (body.studentId) {
      await prisma.homeworkAssignmentStudent.upsert({
        where: {
          assignmentId_studentId: {
            assignmentId: id,
            studentId: body.studentId,
          },
        },
        create: {
          assignmentId: id,
          studentId: body.studentId,
          remindedAt: new Date(),
        },
        update: { remindedAt: new Date() },
      });
    } else {
      for (const s of pending) {
        await prisma.homeworkAssignmentStudent.upsert({
          where: {
            assignmentId_studentId: {
              assignmentId: id,
              studentId: s.id,
            },
          },
          create: {
            assignmentId: id,
            studentId: s.id,
            remindedAt: new Date(),
          },
          update: { remindedAt: new Date() },
        });
      }
    }

    return NextResponse.json({ text, pendingCount: pending.length });
  }

  return NextResponse.json({ error: "未知操作" }, { status: 400 });
}
