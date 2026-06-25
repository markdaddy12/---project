"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { HOMEWORK_TYPES, homeworkTypeLabel, formatDateShort } from "@/lib/constants";

interface Assignment {
  id: string;
  title: string;
  homeworkType: string;
  dueDate: string | null;
  expectedCount: number;
  submittedCount: number;
  pendingStudentIds: string[];
}

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);

  useEffect(() => {
    fetch("/api/assignments")
      .then((r) => r.json())
      .then(setAssignments);
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">作业管理</h2>
          <p className="text-sm text-slate-500">布置作业、追踪提交、一键催交</p>
        </div>
        <Link href="/assignments/new" className="btn-primary text-sm">
          + 布置
        </Link>
      </div>

      {assignments.length === 0 ? (
        <div className="card text-center text-sm text-slate-500">
          还没有布置作业，
          <Link href="/assignments/new" className="text-brand-600">
            去布置
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          {assignments.map((a) => {
            const pending = a.expectedCount - a.submittedCount;
            return (
              <Link
                key={a.id}
                href={`/assignments/${a.id}`}
                className="card block transition hover:border-brand-300"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{a.title}</p>
                    <p className="text-xs text-slate-500">
                      {homeworkTypeLabel(a.homeworkType)}
                      {a.dueDate && ` · 截止 ${formatDateShort(a.dueDate)}`}
                    </p>
                    <p className="mt-1 text-xs">
                      已交 {a.submittedCount}/{a.expectedCount}
                    </p>
                  </div>
                  {pending > 0 ? (
                    <span className="rounded-full bg-red-100 px-2 py-1 text-xs text-red-700">
                      {pending} 未交
                    </span>
                  ) : (
                    <span className="rounded-full bg-green-100 px-2 py-1 text-xs text-green-700">
                      齐
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
