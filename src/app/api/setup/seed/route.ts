import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const templates = [
  {
    id: "tpl-spelling",
    name: "单词默写",
    homeworkType: "spelling",
    parentMessage:
      "【作业通知】\n各位家长好！\n\n今日作业：单词默写\n请让孩子在作业本上默写今日所学单词，写完后拍照发给我。\n要求：字迹工整，每个单词写一遍，注意大小写。\n\n谢谢配合！",
    gradingCriteria: "检查拼写是否正确、大小写、是否漏写、是否有中英文混淆",
  },
  {
    id: "tpl-copy",
    name: "抄写生词",
    homeworkType: "copy",
    parentMessage:
      "【作业通知】\n各位家长好！\n\n今日作业：抄写生词\n请孩子抄写课本生词各3遍，注意字母顺序和拼写。\n完成后拍照发给我。\n\n谢谢配合！",
    gradingCriteria: "检查拼写、是否漏抄、书写工整度",
  },
  {
    id: "tpl-sentence",
    name: "句子改错",
    homeworkType: "sentence",
    parentMessage:
      "【作业通知】\n各位家长好！\n\n今日作业：句子改错/造句\n请孩子完成练习册上的句子练习，注意时态和语法。\n完成后拍照发给我。\n\n谢谢配合！",
    gradingCriteria: "检查时态、主谓一致、冠词、介词、语序",
  },
  {
    id: "tpl-reading",
    name: "阅读理解",
    homeworkType: "reading",
    parentMessage:
      "【作业通知】\n各位家长好！\n\n今日作业：阅读理解\n请孩子完成阅读练习并写出答案。\n完成后拍照发给我。\n\n谢谢配合！",
    gradingCriteria: "检查答案是否与文章匹配、是否理解题意",
  },
  {
    id: "tpl-essay",
    name: "英语作文",
    homeworkType: "essay",
    parentMessage:
      "【作业通知】\n各位家长好！\n\n今日作业：英语小作文\n请孩子用5-8句话描述今日主题，注意基础语法和拼写。\n完成后拍照发给我。\n\n谢谢配合！",
    gradingCriteria: "检查拼写、基础语法、句子通顺度，鼓励性评价",
  },
];

export async function POST() {
  try {
    const students = [
      { id: "seed-小明", name: "小明", grade: "三年级", notes: "拼写需加强" },
      { id: "seed-小红", name: "小红", grade: "四年级", notes: "语法较好" },
      { id: "seed-Tom", name: "Tom", grade: "五年级", notes: null },
    ];

    for (const s of students) {
      await prisma.student.upsert({
        where: { id: s.id },
        update: { name: s.name, grade: s.grade, notes: s.notes },
        create: s,
      });
    }

    for (const t of templates) {
      await prisma.homeworkTemplate.upsert({
        where: { id: t.id },
        update: t,
        create: t,
      });
    }

    await prisma.classSchedule.upsert({
      where: { id: "schedule-tue" },
      update: {},
      create: {
        id: "schedule-tue",
        dayOfWeek: 2,
        startTime: "19:00",
        endTime: "20:30",
        label: "周二晚课",
      },
    });

    await prisma.classSchedule.upsert({
      where: { id: "schedule-thu" },
      update: {},
      create: {
        id: "schedule-thu",
        dayOfWeek: 4,
        startTime: "19:00",
        endTime: "20:30",
        label: "周四晚课",
      },
    });

    const count = await prisma.student.count();
    return NextResponse.json({
      ok: true,
      message: `初始化完成，共 ${count} 名学生`,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "初始化失败";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
