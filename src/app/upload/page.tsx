"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { upload } from "@vercel/blob/client";
import { HOMEWORK_TYPES } from "@/lib/constants";

interface Student {
  id: string;
  name: string;
  grade: string;
}

function UploadForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [students, setStudents] = useState<Student[]>([]);
  const [studentId, setStudentId] = useState(searchParams.get("student") || "");
  const [assignmentId, setAssignmentId] = useState(searchParams.get("assignment") || "");
  const [homeworkType, setHomeworkType] = useState(searchParams.get("type") || "spelling");
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [useClientUpload, setUseClientUpload] = useState(false);

  useEffect(() => {
    fetch("/api/students")
      .then((r) => r.json())
      .then(setStudents)
      .catch(() => setError("加载学生列表失败"));

    fetch("/api/health")
      .then((r) => r.json())
      .then((data) => setUseClientUpload(Boolean(data?.config?.blob)))
      .catch(() => setUseClientUpload(false));
  }, []);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!studentId || !file) {
      setError("请选择学生并上传图片");
      return;
    }

    setLoading(true);
    setError("");

    try {
      if (useClientUpload) {
        // 浏览器直传 Blob，不受 4.5MB 服务端限制
        setLoading(true);
        const blob = await upload(file.name, file, {
          access: "public",
          handleUploadUrl: "/api/upload",
        });

        const res = await fetch("/api/submissions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            studentId,
            homeworkType,
            assignmentId: assignmentId || undefined,
            imageUrl: blob.url,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "上传失败");
        router.push(`/submissions/${data.id}`);
        return;
      }

      const formData = new FormData();
      formData.append("studentId", studentId);
      formData.append("homeworkType", homeworkType);
      if (assignmentId) formData.append("assignmentId", assignmentId);
      formData.append("image", file);

      const res = await fetch("/api/submissions", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "上传失败");
      router.push(`/submissions/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "上传失败");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {assignmentId && (
        <div className="rounded-xl bg-brand-50 px-3 py-2 text-sm text-brand-700">
          关联作业任务，提交后将自动标记为已交
        </div>
      )}

      {useClientUpload && (
        <div className="rounded-xl bg-green-50 px-3 py-2 text-xs text-green-700">
          已启用云端直传，支持大图上传
        </div>
      )}

      <div className="card space-y-4">
        <div>
          <label className="label">选择学生</label>
          <select
            className="input"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            required
          >
            <option value="">请选择学生</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}（{s.grade}）
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">作业类型</label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {HOMEWORK_TYPES.map((type) => (
              <button
                key={type.value}
                type="button"
                onClick={() => setHomeworkType(type.value)}
                className={`rounded-xl border px-3 py-2 text-sm transition ${
                  homeworkType === type.value
                    ? "border-brand-500 bg-brand-50 text-brand-700"
                    : "border-slate-200 bg-white text-slate-600"
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="label">作业照片</label>
          {preview ? (
            <div className="relative h-48 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
              <Image
                src={preview}
                alt="作业预览"
                fill
                className="rounded-xl object-contain"
                unoptimized
              />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 py-8 transition hover:border-brand-400 hover:bg-brand-50">
                <span className="text-3xl">🖼️</span>
                <span className="mt-2 text-sm font-medium text-slate-600">从相册选择</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </label>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 py-8 transition hover:border-brand-400 hover:bg-brand-50">
                <span className="text-3xl">📷</span>
                <span className="mt-2 text-sm font-medium text-slate-600">现场拍照</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </label>
            </div>
          )}
          {preview && (
            <button
              type="button"
              className="btn-secondary mt-2 w-full text-sm"
              onClick={() => {
                setFile(null);
                setPreview(null);
              }}
            >
              重新选择图片
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <button type="submit" className="btn-primary w-full" disabled={loading}>
        {loading ? "上传批改中，请稍候…" : "上传并批改"}
      </button>
    </form>
  );
}

export default function UploadPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">上传作业</h2>
        <p className="mt-1 text-sm text-slate-500">拍照上传，AI 自动批改</p>
      </div>
      <Suspense fallback={<div className="card text-center text-slate-500">加载中…</div>}>
        <UploadForm />
      </Suspense>
    </div>
  );
}
