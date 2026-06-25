"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function NewClassPage() {
  const router = useRouter();
  const [topic, setTopic] = useState("");
  const [sessionDate, setSessionDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const res = await fetch("/api/class/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic, sessionDate }),
    });

    const data = await res.json();
    if (res.ok) {
      router.push(`/class/${data.id}`);
    }
    setLoading(false);
  }

  return (
    <div className="space-y-5">
      <Link href="/class" className="text-sm text-brand-600">← 返回</Link>
      <h2 className="text-xl font-bold">新建课堂记录</h2>
      <p className="text-sm text-slate-500">为所有学生创建今日课堂记录，然后逐个勾选表现</p>

      <form onSubmit={handleSubmit} className="card space-y-3">
        <div>
          <label className="label">上课日期</label>
          <input type="date" className="input" value={sessionDate} onChange={(e) => setSessionDate(e.target.value)} />
        </div>
        <div>
          <label className="label">今日内容（可选）</label>
          <input className="input" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="例如：Unit 3 单词 + 一般现在时" />
        </div>
        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? "创建中…" : "开始记录"}
        </button>
      </form>
    </div>
  );
}
