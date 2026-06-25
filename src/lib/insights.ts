import { prisma } from "./prisma";

export interface ClassMistakeInsight {
  errorType: string;
  count: number;
  students: { id: string; name: string; count: number }[];
  examples: { studentName: string; originalText: string; explanation: string }[];
}

export async function getClassCommonMistakes(
  since: Date,
  limit = 10
): Promise<ClassMistakeInsight[]> {
  const corrections = await prisma.correction.findMany({
    where: {
      isIgnored: false,
      createdAt: { gte: since },
    },
    include: {
      submission: {
        include: { student: true },
      },
    },
  });

  const byType: Record<
    string,
    {
      count: number;
      studentCounts: Record<string, { name: string; count: number }>;
      examples: { studentName: string; originalText: string; explanation: string }[];
    }
  > = {};

  for (const c of corrections) {
    if (!byType[c.errorType]) {
      byType[c.errorType] = { count: 0, studentCounts: {}, examples: [] };
    }
    const entry = byType[c.errorType];
    entry.count++;

    const sid = c.submission.student.id;
    const sname = c.submission.student.name;
    if (!entry.studentCounts[sid]) {
      entry.studentCounts[sid] = { name: sname, count: 0 };
    }
    entry.studentCounts[sid].count++;

    if (entry.examples.length < 3) {
      entry.examples.push({
        studentName: sname,
        originalText: c.originalText,
        explanation: c.explanation,
      });
    }
  }

  return Object.entries(byType)
    .map(([errorType, data]) => ({
      errorType,
      count: data.count,
      students: Object.entries(data.studentCounts)
        .map(([id, s]) => ({ id, name: s.name, count: s.count }))
        .sort((a, b) => b.count - a.count),
      examples: data.examples,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export function getUpcomingClasses(
  schedules: { dayOfWeek: number; startTime: string; endTime: string | null; label: string | null }[]
) {
  const now = new Date();
  const today = now.getDay();
  const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  const upcoming: { schedule: (typeof schedules)[0]; daysUntil: number; isToday: boolean }[] = [];

  for (const schedule of schedules) {
    let daysUntil = schedule.dayOfWeek - today;
    if (daysUntil < 0) daysUntil += 7;
    if (daysUntil === 0 && schedule.startTime < currentTime) {
      daysUntil = 7;
    }
    upcoming.push({
      schedule,
      daysUntil,
      isToday: daysUntil === 0,
    });
  }

  return upcoming.sort((a, b) => a.daysUntil - b.daysUntil);
}
