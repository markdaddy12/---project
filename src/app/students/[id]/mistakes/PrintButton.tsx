"use client";

export function PrintButton() {
  return (
    <button type="button" className="btn-primary text-xs" onClick={() => window.print()}>
      打印 / 存为 PDF
    </button>
  );
}
