import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDateShort, homeworkTypeLabel } from "@/lib/constants";
import { PrintButton } from "./PrintButton";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ days?: string }>;
};

export default async function MistakesPrintPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { days: daysParam } = await searchParams;
  const days = Number(daysParam || 7);

  const student = await prisma.student.findUnique({ where: { id } });
  if (!student) notFound();

  const since = new Date();
  since.setDate(since.getDate() - days);
  since.setHours(0, 0, 0, 0);

  const submissions = await prisma.submission.findMany({
    where: { studentId: id, createdAt: { gte: since } },
    include: {
      corrections: {
        where: { isIgnored: false },
        orderBy: { sortOrder: "asc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const allCorrections = submissions.flatMap((sub) =>
    sub.corrections.map((c) => ({
      ...c,
      homeworkType: sub.homeworkType,
      date: sub.createdAt,
    }))
  );

  return (
    <div className="print-page">
      <div className="no-print mb-4 space-y-3">
        <Link href={`/students/${id}`} className="text-sm text-brand-600">← 返回档案</Link>
        <div className="flex gap-2">
          <Link href={`/students/${id}/mistakes?days=7`} className="btn-secondary text-xs">近7天</Link>
          <Link href={`/students/${id}/mistakes?days=14`} className="btn-secondary text-xs">近14天</Link>
          <Link href={`/students/${id}/mistakes?days=30`} className="btn-secondary text-xs">近30天</Link>
          <PrintButton />
        </div>
      </div>

      <div className="print-content mx-auto max-w-2xl bg-white p-8">
        <header className="border-b-2 border-slate-800 pb-4 text-center">
          <h1 className="text-2xl font-bold">英语错题本</h1>
          <p className="mt-2 text-lg">{student.name} · {student.grade}</p>
          <p className="text-sm text-slate-600">
            {formatDateShort(since)} — {formatDateShort(new Date())} · 共 {allCorrections.length} 题
          </p>
        </header>

        {allCorrections.length === 0 ? (
          <p className="mt-8 text-center text-slate-500">该时段暂无错题记录</p>
        ) : (
          <div className="mt-6 space-y-6">
            {allCorrections.map((c, i) => (
              <div key={c.id} className="break-inside-avoid border-b border-slate-200 pb-4">
                <p className="text-sm text-slate-500">
                  {i + 1}. {homeworkTypeLabel(c.homeworkType)} · {formatDateShort(c.date)} · {c.errorType}
                  {c.questionRef && ` · ${c.questionRef}`}
                </p>
                {c.originalText && (
                  <p className="mt-1"><span className="text-slate-500">题目：</span>{c.originalText}</p>
                )}
                {c.studentAnswer && (
                  <p className="text-red-700">错误：{c.studentAnswer}</p>
                )}
                {c.correctAnswer && (
                  <p className="text-green-700">正确：{c.correctAnswer}</p>
                )}
                <p className="mt-1 text-sm text-slate-600">解析：{c.explanation}</p>
              </div>
            ))}
          </div>
        )}

        <footer className="mt-12 border-t border-slate-300 pt-6">
          <div className="grid grid-cols-2 gap-8 text-sm">
            <div>
              <p className="mb-8">家长签字：_______________</p>
              <p>日期：_______________</p>
            </div>
            <div>
              <p className="mb-8">老师签字：_______________</p>
              <p>日期：_______________</p>
            </div>
          </div>
          <p className="mt-6 text-center text-xs text-slate-400">
            — 英语辅导助手 自动生成 —
          </p>
        </footer>
      </div>

      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
          .print-page { padding: 0 !important; }
          main { max-width: none !important; padding: 0 !important; }
          nav, header { display: none !important; }
        }
      `}</style>
    </div>
  );
}
