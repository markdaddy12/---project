"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ATTENDANCE_OPTIONS, PERFORMANCE_OPTIONS } from "@/lib/constants";
import { CopyButton } from "@/components/CopyButton";

interface Record {
  id: string;
  attendance: string;
  performance: string;
  classNote: string | null;
  parentFeedback: string | null;
  student: { id: string; name: string };
}

interface Session {
  id: string;
  sessionDate: string;
  topic: string | null;
  notes: string | null;
  records: Record[];
}

export default function ClassSessionPage() {
  const params = useParams();
  const id = params.id as string;
  const [session, setSession] = useState<Session | null>(null);
  const [topic, setTopic] = useState("");
  const [saving, setSaving] = useState(false);
  const [records, setRecords] = useState<Record[]>([]);

  const load = useCallback(() => {
    fetch(`/api/class/sessions/${id}`)
      .then((r) => r.json())
      .then((data) => {
        setSession(data);
        setTopic(data.topic || "");
        setRecords(data.records);
      });
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  function updateRecord(recordId: string, field: string, value: string) {
    setRecords((prev) =>
      prev.map((r) => (r.id === recordId ? { ...r, [field]: value } : r))
    );
  }

  async function save() {
    setSaving(true);
    await fetch(`/api/class/sessions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topic,
        sessionDate: session?.sessionDate,
        records: records.map((r) => ({
          id: r.id,
          studentName: r.student.name,
          attendance: r.attendance,
          performance: r.performance,
          classNote: r.classNote,
        })),
      }),
    });
    load();
    setSaving(false);
  }

  if (!session) return <div className="card text-center text-slate-500">加载中…</div>;

  return (
    <div className="space-y-4">
      <Link href="/class" className="text-sm text-brand-600">← 返回</Link>
      <h2 className="text-xl font-bold">课堂记录</h2>

      <div className="card space-y-3">
        <div>
          <label className="label">今日内容</label>
          <input className="input" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Unit 3 单词" />
        </div>
      </div>

      <div className="space-y-3">
        {records.map((r) => (
          <div key={r.id} className="card space-y-2">
            <p className="font-medium">{r.student.name}</p>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="label text-xs">出勤</label>
                <select
                  className="input text-sm"
                  value={r.attendance}
                  onChange={(e) => updateRecord(r.id, "attendance", e.target.value)}
                >
                  {ATTENDANCE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label text-xs">表现</label>
                <select
                  className="input text-sm"
                  value={r.performance}
                  onChange={(e) => updateRecord(r.id, "performance", e.target.value)}
                >
                  {PERFORMANCE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <input
              className="input text-sm"
              placeholder="备注（可选）"
              value={r.classNote || ""}
              onChange={(e) => updateRecord(r.id, "classNote", e.target.value)}
            />
            {r.parentFeedback && (
              <div className="rounded-lg bg-slate-50 p-2">
                <p className="whitespace-pre-wrap text-xs text-slate-600">{r.parentFeedback}</p>
                <CopyButton text={r.parentFeedback} label="复制发家长" className="btn-secondary mt-1 text-xs" />
              </div>
            )}
          </div>
        ))}
      </div>

      <button type="button" className="btn-primary w-full" onClick={save} disabled={saving}>
        {saving ? "保存并生成反馈…" : "保存全部"}
      </button>
    </div>
  );
}
