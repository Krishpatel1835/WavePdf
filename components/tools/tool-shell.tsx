import Link from "next/link";
import { ChevronLeft, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/ui/container";
import { getTool } from "@/lib/tools";

export function ToolShell({
  id,
  children,
  footer = true,
}: {
  id: string;
  children: React.ReactNode;
  footer?: boolean;
}) {
  const tool = getTool(id);
  if (!tool) return null;
  const Icon = tool.icon;

  return (
    <Container className="py-10 sm:py-14">
      <Link
        href="/"
        className="group inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
        All tools
      </Link>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div
            className={`flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${tool.gradient} text-white shadow-lg`}
          >
            <Icon className="size-7" strokeWidth={1.9} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {tool.title}
              </h1>
              <Badge variant="brand">{tool.category}</Badge>
            </div>
            <p className="mt-1.5 max-w-xl text-muted-foreground">
              {tool.description}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8">{children}</div>

      {footer && (
        <p className="mt-8 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <Lock className="size-3" />
          {tool.clientSide
            ? "Processed entirely in your browser — files never leave your device."
            : "Files are encrypted in transit, processed on our servers, and permanently deleted within 30 minutes."}
        </p>
      )}
    </Container>
  );
}
