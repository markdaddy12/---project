"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CopyButton } from "@/components/CopyButton";
import { formatDateShort } from "@/lib/constants";

interface Student {
  id: string;
  name: string;
}

interface Report {
  id: string;
  content: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  student: { name: string };
}

export default function ReportsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [studentId, setStudentId] = useState("");
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d.toISOString().split("T")[0];
  });
  const [endDate, setEndDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [generated, setGenerated] = useState<Report | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/students").then((r) => r.json()).then(setStudents);
    fetch("/api/reports/weekly").then((r) => r.json()).then(setReports);
  }, []);

  async function generate() {
    if (!studentId) return;
    setLoading(true);
    const res = await fetch("/api/reports/weekly", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId, startDate, endDate }),
    });
    const data = await res.json();
    if (res.ok) {
      setGenerated(data);
      setReports((prev) => [data, ...prev]);
    }
    setLoading(false);
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold">周报 / 月报</h2>
        <p className="text-sm text-slate-500">自动生成学习小结，一键发家长</p>
      </div>

      <div className="card space-y-3">
        <div>
          <label className="label">选择学生</label>
          <select className="input" value={studentId} onChange={(e) => setStudentId(e.target.value)}>
            <option value="">请选择</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="label">开始日期</label>
            <input type="date" className="input" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div>
            <label className="label">结束日期</label>
            <input type="date" className="input" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="btn-secondary flex-1 text-xs"
            onClick={() => {
              const d = new Date();
              d.setDate(d.getDate() - 7);
              setStartDate(d.toISOString().split("T")[0]);
              setEndDate(new Date().toISOString().split("T")[0]);
            }}
          >
            最近一周
          </button>
          <button
            type="button"
            className="btn-secondary flex-1 text-xs"
            onClick={() => {
              const d = new Date();
              d.setDate(d.getDate() - 30);
              setStartDate(d.toISOString().split("T")[0]);
              setEndDate(new Date().toISOString().split("T")[0]);
            }}
          >
            最近一月
          </button>
        </div>
        <button type="button" className="btn-primary w-full" onClick={generate} disabled={loading || !studentId}>
          {loading ? "生成中…" : "生成报告"}
        </button>
      </div>

      {generated && (
        <div className="card space-y-2 border-green-200 bg-green-50">
          <p className="font-medium text-green-800">已生成</p>
          <textarea className="input text-sm" rows={10} readOnly value={generated.content} />
          <CopyButton text={generated.content} label="复制发微信" className="btn-primary text-sm" />
        </div>
      )}

      <div className="space-y-2">
        <h3 className="font-semibold">历史报告</h3>
        {reports.length === 0 ? (
          <div className="card text-center text-sm text-slate-500">暂无报告</div>
        ) : (
          reports.map((r) => (
            <div key={r.id} className="card">
              <p className="font-medium">{r.student.name}</p>
              <p className="text-xs text-slate-500">
                {formatDateShort(r.startDate)} - {formatDateShort(r.endDate)}
              </p>
              <CopyButton text={r.content} label="复制" className="btn-secondary mt-2 text-xs" />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
