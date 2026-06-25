"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Student {
  id: string;
  name: string;
  grade: string;
  notes: string | null;
  _count: { submissions: number };
}

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [name, setName] = useState("");
  const [grade, setGrade] = useState("三年级");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const res = await fetch("/api/students");
    setStudents(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    setError("");

    const res = await fetch("/api/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, grade, notes }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "添加失败");
    } else {
      setName("");
      setNotes("");
      await load();
    }
    setLoading(false);
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">学生管理</h2>
        <p className="mt-1 text-sm text-slate-500">添加辅导班学生，关联作业与错题</p>
      </div>

      <form onSubmit={handleAdd} className="card space-y-3">
        <h3 className="font-semibold">添加学生</h3>
        <div>
          <label className="label">姓名</label>
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="例如：小明"
            required
          />
        </div>
        <div>
          <label className="label">年级</label>
          <select
            className="input"
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
          >
            {["一年级", "二年级", "三年级", "四年级", "五年级", "六年级"].map(
              (g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              )
            )}
          </select>
        </div>
        <div>
          <label className="label">备注（可选）</label>
          <input
            className="input"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="例如：基础较弱，拼写需加强"
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button type="submit" className="btn-primary w-full" disabled={loading}>
          添加学生
        </button>
      </form>

      <div className="space-y-2">
        <h3 className="font-semibold">全部学生（{students.length}）</h3>
        {students.length === 0 ? (
          <div className="card text-center text-sm text-slate-500">
            还没有学生
          </div>
        ) : (
          students.map((s) => (
            <Link
              key={s.id}
              href={`/students/${s.id}`}
              className="card block transition hover:border-brand-300"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{s.name}</p>
                  <p className="text-xs text-slate-500">
                    {s.grade} · {s._count.submissions} 份作业
                  </p>
                  {s.notes && (
                    <p className="mt-1 text-xs text-slate-400">{s.notes}</p>
                  )}
                </div>
                <span className="text-slate-400">→</span>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
