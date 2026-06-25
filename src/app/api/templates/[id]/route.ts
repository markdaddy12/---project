import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  const body = await request.json();

  const template = await prisma.homeworkTemplate.update({
    where: { id },
    data: {
      name: body.name,
      homeworkType: body.homeworkType,
      parentMessage: body.parentMessage,
      gradingCriteria: body.gradingCriteria,
    },
  });

  return NextResponse.json(template);
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params;
  await prisma.homeworkTemplate.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
