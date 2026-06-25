import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const students = await prisma.student.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { submissions: true } },
    },
  });
  return NextResponse.json(students);
}

export async function POST(request: Request) {
  const body = await request.json();
  const name = body.name?.trim();
  const grade = body.grade?.trim() || "三年级";
  const notes = body.notes?.trim() || null;

  if (!name) {
    return NextResponse.json({ error: "请填写学生姓名" }, { status: 400 });
  }

  const student = await prisma.student.create({
    data: { name, grade, notes },
  });

  return NextResponse.json(student, { status: 201 });
}
