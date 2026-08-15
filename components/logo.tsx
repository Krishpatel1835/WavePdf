import Link from "next/link";
import { Waves } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  href = "/",
}: {
  className?: string;
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("group inline-flex items-center gap-2", className)}
    >
      <span className="relative inline-flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-wave-500 to-violet-600 shadow-md shadow-wave-600/30 transition-transform duration-300 group-hover:scale-105">
        <Waves className="size-[18px] text-white" strokeWidth={2.4} />
      </span>
      <span className="text-lg font-semibold tracking-tight">
        Wave<span className="text-wave-600 dark:text-wave-400">PDF</span>
      </span>
    </Link>
  );
}
