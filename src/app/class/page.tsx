"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatDateShort } from "@/lib/constants";

interface Session {
  id: string;
  sessionDate: string;
  topic: string | null;
  _count: { records: number };
}

export default function ClassPage() {
  const [sessions, setSessions] = useState<Session[]>([]);

  useEffect(() => {
    fetch("/api/class/sessions").then((r) => r.json()).then(setSessions);
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">课堂记录</h2>
          <p className="text-sm text-slate-500">课后 30 秒记录，自动生成家长反馈</p>
        </div>
        <Link href="/class/new" className="btn-primary text-sm">+ 记课堂</Link>
      </div>

      {sessions.length === 0 ? (
        <div className="card text-center text-sm text-slate-500">
          还没有课堂记录，
          <Link href="/class/new" className="text-brand-600">开始记录</Link>
        </div>
      ) : (
        <div className="space-y-2">
          {sessions.map((s) => (
            <Link
              key={s.id}
              href={`/class/${s.id}`}
              className="card block transition hover:border-brand-300"
            >
              <p className="font-medium">{formatDateShort(s.sessionDate)} 课堂</p>
              <p className="text-xs text-slate-500">
                {s.topic || "未填主题"} · {s._count.records} 名学生
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
