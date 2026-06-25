import { prisma } from "./prisma";
import { formatDateShort, homeworkTypeLabel } from "./constants";

export async function generateWeeklyReportContent(
  studentId: string,
  startDate: Date,
  endDate: Date
): Promise<string> {
  const student = await prisma.student.findUnique({ where: { id: studentId } });
  if (!student) throw new Error("学生不存在");

  const [submissions, classRecords] = await Promise.all([
    prisma.submission.findMany({
      where: {
        studentId,
        createdAt: { gte: startDate, lte: endDate },
      },
      include: {
        corrections: { where: { isIgnored: false } },
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.classRecord.findMany({
      where: {
        studentId,
        session: { sessionDate: { gte: startDate, lte: endDate } },
      },
      include: { session: true },
    }),
  ]);

  const errorStats: Record<string, number> = {};
  let totalErrors = 0;
  for (const sub of submissions) {
    for (const c of sub.corrections) {
      errorStats[c.errorType] = (errorStats[c.errorType] || 0) + 1;
      totalErrors++;
    }
  }

  const topErrors = Object.entries(errorStats)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);

  const attended = classRecords.filter((r) => r.attendance === "present").length;
  const classCount = classRecords.length;

  let text = `【本周学习小结】\n${student.name}家长您好！\n\n`;
  text += `📅 周期：${formatDateShort(startDate)} - ${formatDateShort(endDate)}\n\n`;

  if (classCount > 0) {
    text += `📚 上课 ${classCount} 次，到课 ${attended} 次\n`;
  }

  text += `📝 完成作业 ${submissions.length} 份\n`;

  if (topErrors.length > 0) {
    text += `\n⚠️ 本周主要问题：\n`;
    topErrors.forEach(([type, count], i) => {
      text += `${i + 1}. ${type}（${count} 次）\n`;
    });
  } else if (submissions.length > 0) {
    text += `\n✅ 本周作业整体完成不错，继续保持！\n`;
  }

  if (submissions.length > 0) {
    const types = Array.from(new Set(submissions.map((s) => homeworkTypeLabel(s.homeworkType))));
    text += `\n📋 作业类型：${types.join("、")}\n`;
  }

  text += `\n💡 下周建议：`;
  if (topErrors.length > 0) {
    text += `重点复习「${topErrors[0][0]}」相关知识点，多做同类练习。`;
  } else {
    text += `保持当前学习节奏，继续坚持每日复习。`;
  }

  text += `\n\n如有疑问随时联系我，一起帮孩子进步！`;

  return text;
}

export async function getStudentProfileSummary(studentId: string) {
  const student = await prisma.student.findUnique({ where: { id: studentId } });
  if (!student) return null;

  const [recentSubmissions, recentClassRecords, allSubmissions] = await Promise.all([
    prisma.submission.findMany({
      where: { studentId },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        corrections: { where: { isIgnored: false } },
      },
    }),
    prisma.classRecord.findMany({
      where: { studentId },
      orderBy: { session: { sessionDate: "desc" } },
      take: 3,
      include: { session: true },
    }),
    prisma.submission.findMany({
      where: { studentId },
      include: { corrections: { where: { isIgnored: false } } },
    }),
  ]);

  const errorStats: Record<string, number> = {};
  for (const sub of allSubmissions) {
    for (const c of sub.corrections) {
      errorStats[c.errorType] = (errorStats[c.errorType] || 0) + 1;
    }
  }

  const topErrors = Object.entries(errorStats)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const lastParentReport =
    allSubmissions.find((s) => s.parentReport)?.parentReport ?? null;

  return {
    student,
    topErrors,
    totalSubmissions: allSubmissions.length,
    totalErrors: Object.values(errorStats).reduce((a, b) => a + b, 0),
    lastParentReport,
    recentSubmissions,
    recentClassRecords,
    allSubmissions,
  };
}
