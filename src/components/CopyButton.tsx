"use client";

import { useState } from "react";

export function CopyButton({
  text,
  label = "复制",
  className = "btn-secondary text-xs",
}: {
  text: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button type="button" className={className} onClick={handleCopy}>
      {copied ? "已复制 ✓" : label}
    </button>
  );
}
