import OpenAI from "openai";
import { HomeworkType } from "./constants";

export interface GradingCorrection {
  questionRef?: string;
  originalText: string;
  studentAnswer?: string;
  correctAnswer?: string;
  errorType: string;
  explanation: string;
}

export interface GradingResult {
  recognizedText: string;
  summary: string;
  parentReport: string;
  corrections: GradingCorrection[];
}

const HOMEWORK_PROMPTS: Record<HomeworkType, string> = {
  spelling:
    "这是小学生的英语单词默写作业。重点检查拼写错误、大小写、漏写字母、中英文混淆。",
  copy:
    "这是小学生的英语抄写生词作业。重点检查拼写是否正确、书写是否工整、是否漏抄。",
  sentence:
    "这是小学生的英语句子改错或造句作业。重点检查语法、时态、主谓一致、冠词、介词、语序。",
  essay:
    "这是小学生的英语作文。重点检查拼写、基础语法、句子是否通顺。用鼓励性语气，适合小学生水平。",
  reading:
    "这是小学生的英语阅读理解作业。重点检查答案是否与题目匹配、是否理解题意。",
  other: "这是小学生的英语作业。请按小学英语难度进行批改。",
};

function buildSystemPrompt(homeworkType: HomeworkType): string {
  const typeHint = HOMEWORK_PROMPTS[homeworkType];

  return `你是一位经验丰富的小学英语辅导老师助手。${typeHint}

请分析作业图片，输出严格的 JSON，不要包含 markdown 代码块。

JSON 结构：
{
  "recognizedText": "从图片识别出的主要文字内容（尽量完整）",
  "summary": "给老师的简短批改总结（中文，2-4句）",
  "parentReport": "给家长的学习反馈（中文，适合直接发微信群，3-5句，语气亲切专业）",
  "corrections": [
    {
      "questionRef": "题号或位置，如 第3题",
      "originalText": "原题或原句",
      "studentAnswer": "学生写的答案",
      "correctAnswer": "正确答案",
      "errorType": "拼写错误|时态错误|单复数错误|冠词错误|介词错误|句子结构错误|词汇错误|阅读理解错误|标点错误|其他",
      "explanation": "用简单中文解释为什么错，适合小学生和家长理解"
    }
  ]
}

规则：
1. 只标注明确的错误，不要过度纠错
2. 如果作业全对，corrections 为空数组，summary 和 parentReport 要表扬
3. 解释要简短、具体、用中文
4. errorType 必须从给定选项中选择
5. 如果图片模糊无法识别，corrections 为空，summary 说明无法识别请重拍`;
}

function getClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("未配置 OPENAI_API_KEY，请在 .env 文件中设置");
  }

  const baseURL = process.env.OPENAI_BASE_URL;

  return new OpenAI({
    apiKey,
    ...(baseURL ? { baseURL } : {}),
  });
}

function parseGradingJson(content: string): GradingResult {
  const cleaned = content
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const parsed = JSON.parse(cleaned) as GradingResult;

  if (!parsed.recognizedText || !Array.isArray(parsed.corrections)) {
    throw new Error("AI 返回格式不正确");
  }

  return {
    recognizedText: parsed.recognizedText ?? "",
    summary: parsed.summary ?? "",
    parentReport: parsed.parentReport ?? "",
    corrections: parsed.corrections ?? [],
  };
}

export async function gradeHomeworkImage(
  imageBase64: string,
  mimeType: string,
  homeworkType: HomeworkType,
  studentName: string
): Promise<GradingResult> {
  const client = getClient();
  const model =
    process.env.OPENAI_MODEL ||
    (process.env.OPENAI_BASE_URL?.includes("aliyuncs.com")
      ? "qwen-vl-plus"
      : "gpt-4o-mini");

  const response = await client.chat.completions.create({
    model,
    temperature: 0.2,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: buildSystemPrompt(homeworkType) },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: `学生姓名：${studentName}\n作业类型：${homeworkType}\n请批改这份作业并返回 JSON。`,
          },
          {
            type: "image_url",
            image_url: {
              url: `data:${mimeType};base64,${imageBase64}`,
            },
          },
        ],
      },
    ],
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("AI 未返回批改结果");
  }

  return parseGradingJson(content);
}
