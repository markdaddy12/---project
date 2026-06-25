"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "首页", icon: "🏠" },
  { href: "/class", label: "课堂", icon: "📚" },
  { href: "/upload", label: "批改", icon: "📷" },
  { href: "/assignments", label: "作业", icon: "📋" },
  { href: "/more", label: "更多", icon: "⋯" },
];

export function Nav() {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    if (href === "/more") {
      return ["/more", "/students", "/reports", "/insights", "/schedule", "/templates"].some(
        (p) => pathname.startsWith(p)
      );
    }
    return pathname.startsWith(href);
  }

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <div>
            <h1 className="text-lg font-bold text-brand-700">英语辅导助手</h1>
            <p className="text-xs text-slate-500">上课 · 批改 · 家长对接</p>
          </div>
          <Link href="/upload" className="btn-primary text-sm">
            + 上传
          </Link>
        </div>
      </header>

      <nav className="fixed bottom-0 left-0 right-0 z-10 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-3xl">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-xs ${
                isActive(link.href) ? "text-brand-600 font-medium" : "text-slate-500"
              }`}
            >
              <span className="text-lg">{link.icon}</span>
              {link.label}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
