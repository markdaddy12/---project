import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getUpcomingClasses } from "@/lib/insights";
import { formatDate, homeworkTypeLabel, statusLabel, WEEKDAYS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [
    pendingCount,
    recentSubmissions,
    assignments,
    schedules,
    todaySession,
    allStudents,
  ] = await Promise.all([
    prisma.submission.count({
      where: { status: { in: ["pending", "grading"] } },
    }),
    prisma.submission.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { student: true, _count: { select: { corrections: true } } },
    }),
    prisma.homeworkAssignment.findMany({
      where: {
        OR: [{ dueDate: null }, { dueDate: { gte: today } }],
      },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        students: true,
        submissions: { select: { studentId: true } },
      },
    }),
    prisma.classSchedule.findMany({ where: { isActive: true } }),
    prisma.classSession.findFirst({
      where: {
        sessionDate: { gte: today, lt: tomorrow },
      },
      include: { _count: { select: { records: true } } },
    }),
    prisma.student.count(),
  ]);

  const upcoming = getUpcomingClasses(schedules);
  const nextClass = upcoming[0];

  const pendingAssignments = assignments.map((a) => {
    const expected =
      a.students.length > 0 ? a.students.length : allStudents;
    const submitted = a.submissions.length;
    return { ...a, expected, submitted, pending: expected - submitted };
  });

  const totalPendingSubmit = pendingAssignments.reduce(
    (sum, a) => sum + Math.max(0, a.pending),
    0
  );

  return (
    <div className="space-y-5">
      <section className="card bg-gradient-to-br from-brand-600 to-brand-700 text-white">
        <p className="text-sm opacity-90">今日工作台</p>
        <h2 className="mt-1 text-2xl font-bold">
          {pendingCount > 0
            ? `${pendingCount} 份待确认批改`
            : totalPendingSubmit > 0
              ? `${totalPendingSubmit} 人未交作业`
              : "一切顺利 ✓"}
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link
            href="/class/new"
            className="rounded-xl bg-white/20 px-3 py-1.5 text-sm backdrop-blur hover:bg-white/30"
          >
            记课堂
          </Link>
          <Link
            href="/upload"
            className="rounded-xl bg-white px-3 py-1.5 text-sm font-medium text-brand-700"
          >
            批改作业
          </Link>
          {totalPendingSubmit > 0 && (
            <Link
              href="/assignments"
              className="rounded-xl bg-white/20 px-3 py-1.5 text-sm backdrop-blur hover:bg-white/30"
            >
              催交作业
            </Link>
          )}
        </div>
      </section>

      {nextClass && (
        <section className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500">课程提醒</p>
              <p className="font-medium">
                {nextClass.isToday ? "今天" : `${nextClass.daysUntil} 天后`}
                {WEEKDAYS[nextClass.schedule.dayOfWeek]}{" "}
                {nextClass.schedule.startTime}
                {nextClass.schedule.label && ` · ${nextClass.schedule.label}`}
              </p>
            </div>
            <Link href="/schedule" className="text-sm text-brand-600">
              课程表
            </Link>
          </div>
        </section>
      )}

      {!todaySession && allStudents > 0 && (
        <section className="card border-amber-200 bg-amber-50">
          <p className="text-sm text-amber-800">
            今天还没记课堂表现，
            <Link href="/class/new" className="font-medium underline">
              花 30 秒记录一下
            </Link>
          </p>
        </section>
      )}

      {pendingAssignments.length > 0 && (
        <section>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-semibold">作业催交</h3>
            <Link href="/assignments/new" className="text-sm text-brand-600">
              + 布置作业
            </Link>
          </div>
          <div className="space-y-2">
            {pendingAssignments.map((a) => (
              <Link
                key={a.id}
                href={`/assignments/${a.id}`}
                className="card block transition hover:border-brand-300"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{a.title}</p>
                    <p className="text-xs text-slate-500">
                      {homeworkTypeLabel(a.homeworkType)} · 已交 {a.submitted}/
                      {a.expected}
                    </p>
                  </div>
                  {a.pending > 0 ? (
                    <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700">
                      {a.pending} 人未交
                    </span>
                  ) : (
                    <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700">
                      全部已交
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <h3 className="mb-2 font-semibold">最近批改</h3>
        {recentSubmissions.length === 0 ? (
          <div className="card text-center text-sm text-slate-500">暂无记录</div>
        ) : (
          <div className="space-y-2">
            {recentSubmissions.map((sub) => (
              <Link
                key={sub.id}
                href={`/submissions/${sub.id}`}
                className="card flex items-center justify-between transition hover:border-brand-300"
              >
                <div>
                  <p className="font-medium">
                    {sub.student.name} · {homeworkTypeLabel(sub.homeworkType)}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatDate(sub.createdAt)} · {sub._count.corrections} 处错误
                  </p>
                </div>
                <span className="text-xs text-slate-400">{statusLabel(sub.status)}</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="grid grid-cols-2 gap-2">
        <Link href="/reports" className="card text-center transition hover:border-brand-300">
          <span className="text-2xl">📊</span>
          <p className="mt-1 text-sm font-medium">周报生成</p>
        </Link>
        <Link href="/insights" className="card text-center transition hover:border-brand-300">
          <span className="text-2xl">🔍</span>
          <p className="mt-1 text-sm font-medium">班级错题</p>
        </Link>
      </section>
    </div>
  );
}
