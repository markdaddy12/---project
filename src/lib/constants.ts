export const HOMEWORK_TYPES = [
  { value: "spelling", label: "单词默写" },
  { value: "copy", label: "抄写生词" },
  { value: "sentence", label: "句子改错" },
  { value: "essay", label: "作文" },
  { value: "reading", label: "阅读理解" },
  { value: "other", label: "其他" },
] as const;

export type HomeworkType = (typeof HOMEWORK_TYPES)[number]["value"];

export const ERROR_TYPES = [
  "拼写错误",
  "时态错误",
  "单复数错误",
  "冠词错误",
  "介词错误",
  "句子结构错误",
  "词汇错误",
  "阅读理解错误",
  "标点错误",
  "其他",
] as const;

export type ErrorType = (typeof ERROR_TYPES)[number];

export const ATTENDANCE_OPTIONS = [
  { value: "present", label: "到课" },
  { value: "late", label: "迟到" },
  { value: "absent", label: "请假/缺席" },
] as const;

export const PERFORMANCE_OPTIONS = [
  { value: "good", label: "认真" },
  { value: "average", label: "一般" },
  { value: "needs_attention", label: "需关注" },
] as const;

export const WEEKDAYS = [
  "周日",
  "周一",
  "周二",
  "周三",
  "周四",
  "周五",
  "周六",
] as const;

export function homeworkTypeLabel(value: string): string {
  return HOMEWORK_TYPES.find((t) => t.value === value)?.label ?? value;
}

export function attendanceLabel(value: string): string {
  return ATTENDANCE_OPTIONS.find((o) => o.value === value)?.label ?? value;
}

export function performanceLabel(value: string): string {
  return PERFORMANCE_OPTIONS.find((o) => o.value === value)?.label ?? value;
}

export function statusLabel(status: string): string {
  const map: Record<string, string> = {
    pending: "待批改",
    grading: "批改中",
    reviewed: "已确认",
    failed: "批改失败",
  };
  return map[status] ?? status;
}

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleString("zh-CN", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDateShort(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("zh-CN", {
    month: "numeric",
    day: "numeric",
  });
}

export function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function endOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}
