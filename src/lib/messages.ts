import { attendanceLabel, formatDateShort, homeworkTypeLabel, performanceLabel } from "./constants";

export function buildClassFeedback(params: {
  studentName: string;
  topic?: string | null;
  attendance: string;
  performance: string;
  classNote?: string | null;
  sessionDate: Date;
}): string {
  const { studentName, topic, attendance, performance, classNote, sessionDate } = params;
  const dateStr = formatDateShort(sessionDate);

  let text = `【${dateStr} 课堂反馈】\n${studentName}家长您好！\n\n`;

  if (topic) text += `今日内容：${topic}\n`;
  text += `出勤：${attendanceLabel(attendance)}\n`;
  text += `课堂表现：${performanceLabel(performance)}\n`;

  if (classNote?.trim()) {
    text += `\n老师备注：${classNote.trim()}\n`;
  }

  if (performance === "good") {
    text += `\n孩子今天上课状态不错，请继续保持！`;
  } else if (performance === "needs_attention") {
    text += `\n今天需要多加关注，建议回家复习今日内容，有问题随时联系我。`;
  } else {
    text += `\n整体表现正常，回家后可适当复习今日所学。`;
  }

  return text;
}

export function buildHomeworkFeedback(params: {
  studentName: string;
  homeworkType: string;
  summary?: string | null;
  errorCount: number;
}): string {
  const { studentName, homeworkType, summary, errorCount } = params;
  let text = `【作业批改反馈】\n${studentName}家长您好！\n\n`;
  text += `作业类型：${homeworkTypeLabel(homeworkType)}\n`;

  if (errorCount === 0) {
    text += `本次作业完成得很好，未发现明显错误！👏\n`;
  } else {
    text += `本次共发现 ${errorCount} 处需要改正的地方。\n`;
  }

  if (summary?.trim()) {
    text += `\n${summary.trim()}\n`;
  }

  text += `\n详细错题已记录，请鼓励孩子复习巩固。`;
  return text;
}

export function buildReminderMessage(params: {
  studentName: string;
  assignmentTitle: string;
  dueDate?: Date | null;
}): string {
  const { studentName, assignmentTitle, dueDate } = params;
  let text = `${studentName}家长您好！\n\n`;
  text += `今天的作业「${assignmentTitle}」还没有收到哦～`;
  if (dueDate) {
    text += `请在 ${formatDateShort(dueDate)} 前拍照发给我。`;
  } else {
    text += `麻烦拍照发给我，谢谢配合！`;
  }
  return text;
}

export function buildBatchReminderMessage(
  studentNames: string[],
  assignmentTitle: string
): string {
  if (studentNames.length === 1) {
    return buildReminderMessage({
      studentName: studentNames[0],
      assignmentTitle,
    });
  }
  return `各位家长好！\n\n以下同学的「${assignmentTitle}」还未收到：${studentNames.join("、")}。\n麻烦尽快拍照发给我，谢谢配合！`;
}
