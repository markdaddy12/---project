import Link from "next/link";

const menuItems = [
  { href: "/students", icon: "👧", title: "学生管理", desc: "添加学生、查看档案" },
  { href: "/reports", icon: "📊", title: "周报 / 月报", desc: "一键生成家长小结" },
  { href: "/insights", icon: "🔍", title: "班级共性错题", desc: "备课参考、重点讲解" },
  { href: "/schedule", icon: "📅", title: "课程表", desc: "上课时间提醒" },
  { href: "/templates", icon: "📝", title: "作业模板", desc: "作业说明一键复制" },
  { href: "/assignments/new", icon: "📋", title: "布置作业", desc: "创建作业并追踪提交" },
];

export default function MorePage() {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold">更多功能</h2>
        <p className="mt-1 text-sm text-slate-500">学生、报告、课程表与模板</p>
      </div>

      <div className="space-y-2">
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="card flex items-center gap-4 transition hover:border-brand-300"
          >
            <span className="text-2xl">{item.icon}</span>
            <div className="flex-1">
              <p className="font-medium">{item.title}</p>
              <p className="text-xs text-slate-500">{item.desc}</p>
            </div>
            <span className="text-slate-400">→</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
