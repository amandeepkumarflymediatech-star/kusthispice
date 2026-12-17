"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function AdminFormHeader({
  backHref,
  backLabel,
  title,
  subtitle,
  rightSlot,
}: {
  backHref: string;
  backLabel: string;
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="space-y-1.5">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#666666] hover:text-[#111111] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {backLabel}
        </Link>
        <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#111111]">
          {title}
        </h2>
        {subtitle && <p className="text-xs text-[#666666]">{subtitle}</p>}
      </div>
      {rightSlot && <div className="flex items-center gap-2">{rightSlot}</div>}
    </div>
  );
}
