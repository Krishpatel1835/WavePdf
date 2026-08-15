"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { categories, toolsByCategory, type Tool } from "@/lib/tools";

function ToolCard({ tool, index }: { tool: Tool; index: number }) {
  const Icon = tool.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.4, delay: (index % 4) * 0.06 }}
    >
      <Link
        href={`/${tool.id}`}
        className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-wave-400/50 hover:shadow-lg hover:shadow-wave-600/10"
      >
        <div
          className={`pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-gradient-to-br ${tool.gradient} opacity-[0.07] blur-2xl transition-opacity duration-300 group-hover:opacity-[0.16]`}
        />
        <div className="flex items-start justify-between">
          <span
            className={`flex size-11 items-center justify-center rounded-xl bg-gradient-to-br ${tool.gradient} text-white shadow-md`}
          >
            <Icon className="size-5" strokeWidth={2} />
          </span>
          <ArrowUpRight className="size-4 text-muted-foreground/40 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-wave-500" />
        </div>
        <div className="mt-5">
          <h3 className="text-base font-semibold">{tool.title}</h3>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {tool.short}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}

export function ToolsGrid() {
  return (
    <section id="tools" className="scroll-mt-24 py-16 sm:py-24">
      <Container>
        <div className="flex flex-col items-center text-center">
          <Badge variant="brand">All tools</Badge>
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Every tool you need. One clean workspace.
          </h2>
          <p className="mt-3 max-w-xl text-muted-foreground">
            Seven purpose-built tools that cover the whole document lifecycle —
            created in seconds, delivered with pixel-perfect quality.
          </p>
        </div>

        <div className="mt-12 space-y-12">
          {categories.map((cat) => (
            <div key={cat}>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                {cat}
              </h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {toolsByCategory(cat).map((tool, i) => (
                  <ToolCard key={tool.id} tool={tool} index={i} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
