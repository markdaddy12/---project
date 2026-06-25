"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Insight {
  errorType: string;
  count: number;
  students: { id: string; name: string; count: number }[];
  examples: { studentName: string; originalText: string; explanation: string }[];
}

export default function InsightsPage() {
  const [days, setDays] = useState(7);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/insights/common-mistakes?days=${days}`)
      .then((r) => r.json())
      .then((data) => {
        setInsights(data.insights);
        setLoading(false);
      });
  }, [days]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold">班级共性错题</h2>
        <p className="text-sm text-slate-500">发现全班薄弱环节，帮助备课重点讲解</p>
      </div>

      <div className="flex gap-2">
        {[7, 14, 30].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setDays(d)}
            className={`rounded-xl px-3 py-1.5 text-sm ${
              days === d ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-600"
            }`}
          >
            近 {d} 天
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card text-center text-slate-500">分析中…</div>
      ) : insights.length === 0 ? (
        <div className="card text-center text-sm text-slate-500">
          暂无错题数据，批改作业后会自动统计
        </div>
      ) : (
        <div className="space-y-3">
          {insights.map((item, i) => (
            <div key={item.errorType} className="card">
              <div className="flex items-center justify-between">
                <p className="font-medium">
                  {i + 1}. {item.errorType}
                </p>
                <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-700">
                  {item.count} 次
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-500">
                涉及学生：{item.students.map((s) => `${s.name}(${s.count})`).join("、")}
              </p>
              {item.examples.length > 0 && (
                <div className="mt-2 space-y-1 rounded-lg bg-slate-50 p-2">
                  {item.examples.map((ex, j) => (
                    <p key={j} className="text-xs text-slate-600">
                      <span className="font-medium">{ex.studentName}:</span> {ex.originalText} — {ex.explanation}
                    </p>
                  ))}
                </div>
              )}
              <p className="mt-2 text-xs text-brand-600">
                💡 建议下节课重点讲解「{item.errorType}」
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
