import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  const body = await request.json();

  const schedule = await prisma.classSchedule.update({
    where: { id },
    data: body,
  });

  return NextResponse.json(schedule);
}

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params;
  await prisma.classSchedule.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
