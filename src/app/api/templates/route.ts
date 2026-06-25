import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const templates = await prisma.homeworkTemplate.findMany({
    orderBy: { homeworkType: "asc" },
  });
  return NextResponse.json(templates);
}

export async function POST(request: Request) {
  const body = await request.json();
  const name = body.name?.trim();
  const homeworkType = body.homeworkType;
  const parentMessage = body.parentMessage?.trim();
  const gradingCriteria = body.gradingCriteria?.trim();

  if (!name || !homeworkType || !parentMessage || !gradingCriteria) {
    return NextResponse.json({ error: "请填写完整模板信息" }, { status: 400 });
  }

  const template = await prisma.homeworkTemplate.create({
    data: { name, homeworkType, parentMessage, gradingCriteria },
  });

  return NextResponse.json(template, { status: 201 });
}
