import Link from "next/link";
import { notFound } from "next/navigation";
import { getStudentProfileSummary } from "@/lib/reports";
import {
  attendanceLabel,
  formatDate,
  formatDateShort,
  homeworkTypeLabel,
  performanceLabel,
  statusLabel,
} from "@/lib/constants";
import { CopyButton } from "@/components/CopyButton";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function StudentDetailPage({ params }: Props) {
  const { id } = await params;
  const profile = await getStudentProfileSummary(id);

  if (!profile) notFound();

  const { student, topErrors, totalSubmissions, totalErrors, lastParentReport, recentSubmissions, recentClassRecords, allSubmissions } = profile;

  return (
    <div className="space-y-5">
      <div>
        <Link href="/students" className="text-sm text-brand-600">← 返回</Link>
        <h2 className="mt-2 text-xl font-bold">{student.name}</h2>
        <p className="text-sm text-slate-500">
          {student.grade} · {totalSubmissions} 份作业 · 累计 {totalErrors} 处错误
        </p>
        {student.notes && (
          <p className="mt-1 text-sm text-slate-400">备注：{student.notes}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Link href={`/upload?student=${student.id}`} className="btn-primary text-center text-sm">
          上传作业
        </Link>
        <Link href={`/students/${student.id}/mistakes`} className="btn-secondary text-center text-sm">
          错题本 PDF
        </Link>
      </div>

      {lastParentReport && (
        <section className="card">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-semibold">上次家长反馈</h3>
            <CopyButton text={lastParentReport} label="复制" className="btn-secondary text-xs" />
          </div>
          <p className="whitespace-pre-wrap text-sm text-slate-600">{lastParentReport}</p>
        </section>
      )}

      {topErrors.length > 0 && (
        <section className="card">
          <h3 className="mb-3 font-semibold">常见错误</h3>
          <div className="space-y-2">
            {topErrors.map(([type, count]) => (
              <div key={type} className="flex items-center justify-between text-sm">
                <span>{type}</span>
                <span className="rounded-full bg-red-50 px-2 py-0.5 text-red-600">{count} 次</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {recentClassRecords.length > 0 && (
        <section>
          <h3 className="mb-2 font-semibold">最近课堂</h3>
          <div className="space-y-2">
            {recentClassRecords.map((r) => (
              <div key={r.id} className="card text-sm">
                <p className="font-medium">{formatDateShort(r.session.sessionDate)}</p>
                <p className="text-xs text-slate-500">
                  {r.session.topic || "—"} · {attendanceLabel(r.attendance)} · {performanceLabel(r.performance)}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-semibold">最近 3 次作业</h3>
          <Link href="/reports" className="text-xs text-brand-600">生成周报</Link>
        </div>
        <div className="space-y-2">
          {recentSubmissions.length === 0 ? (
            <div className="card text-center text-sm text-slate-500">暂无作业</div>
          ) : (
            recentSubmissions.slice(0, 3).map((sub) => (
              <Link
                key={sub.id}
                href={`/submissions/${sub.id}`}
                className="card block transition hover:border-brand-300"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{homeworkTypeLabel(sub.homeworkType)}</p>
                    <p className="text-xs text-slate-500">
                      {formatDate(sub.createdAt)} · {sub.corrections.length} 处错误
                    </p>
                  </div>
                  <span className="text-xs text-slate-400">{statusLabel(sub.status)}</span>
                </div>
              </Link>
            ))
          )}
        </div>
      </section>

      <section>
        <h3 className="mb-2 font-semibold">全部作业</h3>
        <div className="space-y-2">
          {allSubmissions.map((sub) => (
            <Link
              key={sub.id}
              href={`/submissions/${sub.id}`}
              className="card block text-sm transition hover:border-brand-300"
            >
              {homeworkTypeLabel(sub.homeworkType)} · {formatDate(sub.createdAt)}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
