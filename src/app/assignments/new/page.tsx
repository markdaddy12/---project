"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { HOMEWORK_TYPES } from "@/lib/constants";
import { CopyButton } from "@/components/CopyButton";

interface Student {
  id: string;
  name: string;
}

interface Template {
  id: string;
  name: string;
  homeworkType: string;
  parentMessage: string;
  gradingCriteria: string;
}

export default function NewAssignmentPage() {
  const router = useRouter();
  const [students, setStudents] = useState<Student[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [title, setTitle] = useState("");
  const [homeworkType, setHomeworkType] = useState("spelling");
  const [description, setDescription] = useState("");
  const [gradingPoints, setGradingPoints] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [allStudents, setAllStudents] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/students").then((r) => r.json()),
      fetch("/api/templates").then((r) => r.json()),
    ]).then(([s, t]) => {
      setStudents(s);
      setTemplates(t);
    });
  }, []);

  function applyTemplate(templateId: string) {
    const t = templates.find((x) => x.id === templateId);
    if (!t) return;
    setHomeworkType(t.homeworkType);
    setTitle(t.name);
    setDescription(t.parentMessage);
    setGradingPoints(t.gradingCriteria);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const res = await fetch("/api/assignments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        homeworkType,
        description,
        gradingPoints,
        dueDate: dueDate || null,
        studentIds: allStudents ? [] : selectedStudents,
        templateId: templates.find((t) => t.name === title)?.id,
      }),
    });

    const data = await res.json();
    if (res.ok) {
      router.push(`/assignments/${data.id}`);
    }
    setLoading(false);
  }

  return (
    <div className="space-y-5">
      <Link href="/assignments" className="text-sm text-brand-600">
        ← 返回
      </Link>
      <h2 className="text-xl font-bold">布置作业</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {templates.length > 0 && (
          <div className="card">
            <p className="mb-2 text-sm font-medium">从模板选择</p>
            <div className="flex flex-wrap gap-2">
              {templates.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => applyTemplate(t.id)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs hover:border-brand-400"
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="card space-y-3">
          <div>
            <label className="label">作业标题</label>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div>
            <label className="label">作业类型</label>
            <select className="input" value={homeworkType} onChange={(e) => setHomeworkType(e.target.value)}>
              {HOMEWORK_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">截止日期（可选）</label>
            <input type="date" className="input" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
          <div>
            <label className="label">发给家长的作业说明</label>
            <textarea className="input" rows={5} value={description} onChange={(e) => setDescription(e.target.value)} />
            {description && <CopyButton text={description} label="复制发家长" className="btn-secondary mt-2 text-xs" />}
          </div>
          <div>
            <label className="label">批改要点（老师参考）</label>
            <textarea className="input" rows={2} value={gradingPoints} onChange={(e) => setGradingPoints(e.target.value)} />
          </div>
          <div>
            <label className="label">应交学生</label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={allStudents} onChange={(e) => setAllStudents(e.target.checked)} />
              全部学生（{students.length} 人）
            </label>
            {!allStudents && (
              <div className="mt-2 flex flex-wrap gap-2">
                {students.map((s) => (
                  <label key={s.id} className="flex items-center gap-1 text-sm">
                    <input
                      type="checkbox"
                      checked={selectedStudents.includes(s.id)}
                      onChange={(e) => {
                        if (e.target.checked) setSelectedStudents([...selectedStudents, s.id]);
                        else setSelectedStudents(selectedStudents.filter((id) => id !== s.id));
                      }}
                    />
                    {s.name}
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>

        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? "创建中…" : "布置作业"}
        </button>
      </form>
    </div>
  );
}
