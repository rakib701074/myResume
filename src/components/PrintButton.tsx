"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button onClick={() => window.print()} className="btn-ghost no-print inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 font-medium">
      <Printer className="h-4 w-4" aria-hidden /> Print
    </button>
  );
}
