"use client";

import { useEffect, useState } from "react";
import { WEEKDAYS } from "@/lib/constants";
import { getUpcomingClasses } from "@/lib/insights";

interface Schedule {
  id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string | null;
  label: string | null;
  isActive: boolean;
}

export default function SchedulePage() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [dayOfWeek, setDayOfWeek] = useState(2);
  const [startTime, setStartTime] = useState("19:00");
  const [endTime, setEndTime] = useState("20:30");
  const [label, setLabel] = useState("");

  function load() {
    fetch("/api/schedule").then((r) => r.json()).then(setSchedules);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/schedule", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dayOfWeek, startTime, endTime, label }),
    });
    setLabel("");
    load();
  }

  async function handleDelete(id: string) {
    await fetch(`/api/schedule/${id}`, { method: "DELETE" });
    load();
  }

  const upcoming = getUpcomingClasses(schedules);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold">课程表</h2>
        <p className="text-sm text-slate-500">设置上课时间，首页会显示下次课程提醒</p>
      </div>

      {upcoming.length > 0 && (
        <div className="card border-brand-200 bg-brand-50">
          <p className="text-sm font-medium text-brand-800">下次上课</p>
          <p className="mt-1">
            {upcoming[0].isToday ? "今天" : `${upcoming[0].daysUntil} 天后`}
            {" "}{WEEKDAYS[upcoming[0].schedule.dayOfWeek]}{" "}
            {upcoming[0].schedule.startTime}
            {upcoming[0].schedule.label && ` · ${upcoming[0].schedule.label}`}
          </p>
        </div>
      )}

      <form onSubmit={handleAdd} className="card space-y-3">
        <h3 className="font-semibold">添加上课时间</h3>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="label">星期</label>
            <select className="input" value={dayOfWeek} onChange={(e) => setDayOfWeek(Number(e.target.value))}>
              {WEEKDAYS.map((d, i) => (
                <option key={d} value={i}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">开始时间</label>
            <input type="time" className="input" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="label">结束时间</label>
            <input type="time" className="input" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
          </div>
          <div>
            <label className="label">备注</label>
            <input className="input" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="晚课" />
          </div>
        </div>
        <button type="submit" className="btn-primary w-full">添加</button>
      </form>

      <div className="space-y-2">
        {schedules.map((s) => (
          <div key={s.id} className="card flex items-center justify-between">
            <div>
              <p className="font-medium">
                {WEEKDAYS[s.dayOfWeek]} {s.startTime}
                {s.endTime && ` - ${s.endTime}`}
              </p>
              {s.label && <p className="text-xs text-slate-500">{s.label}</p>}
            </div>
            <button type="button" className="text-xs text-red-500" onClick={() => handleDelete(s.id)}>
              删除
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
