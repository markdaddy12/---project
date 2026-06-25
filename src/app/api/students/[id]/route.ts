import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;

  const student = await prisma.student.findUnique({
    where: { id },
    include: {
      submissions: {
        orderBy: { createdAt: "desc" },
        include: {
          corrections: {
            where: { isIgnored: false },
          },
        },
      },
    },
  });

  if (!student) {
    return NextResponse.json({ error: "学生不存在" }, { status: 404 });
  }

  const errorStats: Record<string, number> = {};
  for (const sub of student.submissions) {
    for (const c of sub.corrections) {
      errorStats[c.errorType] = (errorStats[c.errorType] || 0) + 1;
    }
  }

  const topErrors = Object.entries(errorStats)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return NextResponse.json({ ...student, topErrors });
}
