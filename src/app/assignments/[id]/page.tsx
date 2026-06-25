"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { CopyButton } from "@/components/CopyButton";
import { homeworkTypeLabel, formatDateShort } from "@/lib/constants";

interface StudentStatus {
  student: { id: string; name: string; grade: string };
  submitted: boolean;
  submission?: { id: string };
  remindedAt: string | null;
}

export default function AssignmentDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [data, setData] = useState<{
    assignment: {
      id: string;
      title: string;
      homeworkType: string;
      description: string | null;
      dueDate: string | null;
    };
    studentStatus: StudentStatus[];
    pendingCount: number;
  } | null>(null);
  const [reminderText, setReminderText] = useState("");

  const load = useCallback(() => {
    fetch(`/api/assignments/${id}`)
      .then((r) => r.json())
      .then(setData);
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function remind(studentId?: string) {
    const res = await fetch(`/api/assignments/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "remind", studentId }),
    });
    const result = await res.json();
    setReminderText(result.text);
    load();
  }

  if (!data) return <div className="card text-center text-slate-500">加载中…</div>;

  const { assignment, studentStatus, pendingCount } = data;

  return (
    <div className="space-y-5">
      <Link href="/assignments" className="text-sm text-brand-600">← 返回</Link>

      <div className="card">
        <h2 className="text-xl font-bold">{assignment.title}</h2>
        <p className="text-sm text-slate-500">
          {homeworkTypeLabel(assignment.homeworkType)}
          {assignment.dueDate && ` · 截止 ${formatDateShort(assignment.dueDate)}`}
        </p>
        {assignment.description && (
          <div className="mt-3 rounded-xl bg-slate-50 p-3">
            <p className="whitespace-pre-wrap text-sm">{assignment.description}</p>
            <CopyButton text={assignment.description} label="复制作业说明" className="btn-secondary mt-2 text-xs" />
          </div>
        )}
      </div>

      {pendingCount > 0 && (
        <div className="card space-y-3 border-amber-200 bg-amber-50">
          <p className="font-medium text-amber-800">{pendingCount} 人还未交作业</p>
          <button type="button" className="btn-primary w-full" onClick={() => remind()}>
            一键生成催交话术
          </button>
          {reminderText && (
            <div>
              <textarea className="input text-sm" rows={4} readOnly value={reminderText} />
              <CopyButton text={reminderText} label="复制发微信" className="btn-secondary mt-2 text-xs" />
            </div>
          )}
        </div>
      )}

      <div className="space-y-2">
        <h3 className="font-semibold">提交状态</h3>
        {studentStatus.map((s) => (
          <div key={s.student.id} className="card flex items-center justify-between">
            <div>
              <p className="font-medium">{s.student.name}</p>
              <p className="text-xs text-slate-500">{s.student.grade}</p>
            </div>
            <div className="flex items-center gap-2">
              {s.submitted ? (
                <Link
                  href={`/submissions/${s.submission?.id}`}
                  className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700"
                >
                  已交 · 查看
                </Link>
              ) : (
                <>
                  <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700">未交</span>
                  <button
                    type="button"
                    className="text-xs text-brand-600"
                    onClick={() => remind(s.student.id)}
                  >
                    催
                  </button>
                  <Link
                    href={`/upload?student=${s.student.id}&assignment=${id}&type=${assignment.homeworkType}`}
                    className="text-xs text-brand-600"
                  >
                    上传
                  </Link>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
