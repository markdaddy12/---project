"use client";

import { useEffect, useState } from "react";
import { HOMEWORK_TYPES, homeworkTypeLabel } from "@/lib/constants";
import { CopyButton } from "@/components/CopyButton";

interface Template {
  id: string;
  name: string;
  homeworkType: string;
  parentMessage: string;
  gradingCriteria: string;
}

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);

  function load() {
    fetch("/api/templates").then((r) => r.json()).then(setTemplates);
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold">作业模板</h2>
        <p className="text-sm text-slate-500">常用作业说明，一键复制发家长群</p>
      </div>

      <div className="space-y-3">
        {templates.map((t) => (
          <div key={t.id} className="card">
            <button
              type="button"
              className="flex w-full items-center justify-between text-left"
              onClick={() => setExpanded(expanded === t.id ? null : t.id)}
            >
              <div>
                <p className="font-medium">{t.name}</p>
                <p className="text-xs text-slate-500">{homeworkTypeLabel(t.homeworkType)}</p>
              </div>
              <span className="text-slate-400">{expanded === t.id ? "▲" : "▼"}</span>
            </button>

            {expanded === t.id && (
              <div className="mt-3 space-y-3 border-t border-slate-100 pt-3">
                <div>
                  <p className="mb-1 text-xs font-medium text-slate-500">家长通知</p>
                  <p className="whitespace-pre-wrap text-sm">{t.parentMessage}</p>
                  <CopyButton text={t.parentMessage} label="复制通知" className="btn-secondary mt-2 text-xs" />
                </div>
                <div>
                  <p className="mb-1 text-xs font-medium text-slate-500">批改要点</p>
                  <p className="text-sm text-slate-600">{t.gradingCriteria}</p>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <p className="text-center text-xs text-slate-400">
        布置作业时可选择模板自动填充
      </p>
    </div>
  );
}
