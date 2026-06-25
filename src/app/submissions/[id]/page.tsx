"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { homeworkTypeLabel, statusLabel } from "@/lib/constants";

interface Correction {
  id: string;
  questionRef: string | null;
  originalText: string;
  studentAnswer: string | null;
  correctAnswer: string | null;
  errorType: string;
  explanation: string;
  teacherFeedback: string | null;
  isConfirmed: boolean;
  isIgnored: boolean;
}

interface Submission {
  id: string;
  homeworkType: string;
  imagePath: string;
  imageData?: string | null;
  imageMime?: string | null;
  recognizedText: string | null;
  summary: string | null;
  parentReport: string | null;
  status: string;
  student: { id: string; name: string; grade: string };
  corrections: Correction[];
}

export default function SubmissionPage() {
  const params = useParams();
  const id = params.id as string;

  const [submission, setSubmission] = useState<Submission | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [summary, setSummary] = useState("");
  const [parentReport, setParentReport] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const res = await fetch(`/api/submissions/${id}`);
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "加载失败");
      setLoading(false);
      return;
    }
    setSubmission(data);
    setSummary(data.summary || "");
    setParentReport(data.parentReport || "");
    setLoading(false);
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function updateCorrection(
    correctionId: string,
    data: Partial<Correction>
  ) {
    const res = await fetch(`/api/corrections/${correctionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) load();
  }

  async function saveSummary() {
    setSaving(true);
    await fetch(`/api/submissions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ summary, parentReport }),
    });
    setSaving(false);
  }

  async function confirmAll() {
    setSaving(true);
    await saveSummary();
    const res = await fetch("/api/submissions/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ submissionId: id }),
    });
    if (res.ok) {
      await load();
    }
    setSaving(false);
  }

  async function regrade() {
    setSaving(true);
    setError("");
    const res = await fetch(`/api/submissions/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "regrade" }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "重新批改失败");
    } else {
      setSubmission(data);
      setSummary(data.summary || "");
      setParentReport(data.parentReport || "");
    }
    setSaving(false);
  }

  async function copyReport() {
    await navigator.clipboard.writeText(parentReport);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (loading) {
    return (
      <div className="card text-center text-slate-500">加载中…</div>
    );
  }

  if (!submission) {
    return (
      <div className="card text-center text-red-600">{error || "作业不存在"}</div>
    );
  }

  const activeCorrections = submission.corrections.filter((c) => !c.isIgnored);

  const imageSrc =
    submission.imagePath === "inline" && submission.imageData
      ? `data:${submission.imageMime || "image/jpeg"};base64,${submission.imageData}`
      : submission.imagePath;

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">
            {submission.student.name} · {homeworkTypeLabel(submission.homeworkType)}
          </h2>
          <p className="text-sm text-slate-500">
            {submission.student.grade} · {statusLabel(submission.status)}
          </p>
        </div>
        <Link href={`/students/${submission.student.id}`} className="btn-secondary text-xs">
          学生档案
        </Link>
      </div>

      <div className="card">
        <div className="relative h-56 w-full">
          <Image
            src={imageSrc}
            alt="作业原图"
            fill
            className="rounded-xl object-contain"
            unoptimized
          />
        </div>
      </div>

      {submission.recognizedText && (
        <div className="card">
          <h3 className="mb-2 font-semibold">识别内容</h3>
          <p className="whitespace-pre-wrap text-sm text-slate-600">
            {submission.recognizedText}
          </p>
        </div>
      )}

      <div className="card space-y-3">
        <h3 className="font-semibold">
          错误列表（{activeCorrections.length} 处）
        </h3>
        {activeCorrections.length === 0 ? (
          <p className="text-sm text-green-600">🎉 未发现明显错误，做得很棒！</p>
        ) : (
          <div className="space-y-3">
            {activeCorrections.map((c, i) => (
              <div
                key={c.id}
                className={`rounded-xl border p-3 ${
                  c.isConfirmed ? "border-green-200 bg-green-50" : "border-slate-200"
                }`}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-medium text-brand-600">
                    {c.questionRef || `错误 ${i + 1}`} · {c.errorType}
                  </span>
                  {c.isConfirmed && (
                    <span className="text-xs text-green-600">已确认</span>
                  )}
                </div>
                {c.originalText && (
                  <p className="text-sm">
                    <span className="text-slate-500">原题：</span>
                    {c.originalText}
                  </p>
                )}
                {c.studentAnswer && (
                  <p className="text-sm text-red-600">
                    学生：{c.studentAnswer}
                  </p>
                )}
                {c.correctAnswer && (
                  <p className="text-sm text-green-700">
                    正确：{c.correctAnswer}
                  </p>
                )}
                <textarea
                  className="input mt-2 text-sm"
                  rows={2}
                  value={c.explanation}
                  onChange={(e) =>
                    updateCorrection(c.id, { explanation: e.target.value })
                  }
                  placeholder="错误解释"
                />
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    className="btn-secondary flex-1 text-xs"
                    onClick={() => updateCorrection(c.id, { isConfirmed: true })}
                  >
                    确认
                  </button>
                  <button
                    type="button"
                    className="btn-secondary flex-1 text-xs"
                    onClick={() => updateCorrection(c.id, { isIgnored: true })}
                  >
                    忽略
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card space-y-3">
        <h3 className="font-semibold">老师总结</h3>
        <textarea
          className="input"
          rows={3}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="批改总结"
        />
      </div>

      <div className="card space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">家长反馈（可发微信）</h3>
          <button type="button" className="btn-secondary text-xs" onClick={copyReport}>
            {copied ? "已复制 ✓" : "复制"}
          </button>
        </div>
        <textarea
          className="input"
          rows={4}
          value={parentReport}
          onChange={(e) => setParentReport(e.target.value)}
          placeholder="家长反馈文案"
        />
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          className="btn-secondary flex-1"
          onClick={regrade}
          disabled={saving}
        >
          重新批改
        </button>
        <button
          type="button"
          className="btn-primary flex-1"
          onClick={confirmAll}
          disabled={saving}
        >
          {saving ? "保存中…" : "确认并保存"}
        </button>
      </div>
    </div>
  );
}
