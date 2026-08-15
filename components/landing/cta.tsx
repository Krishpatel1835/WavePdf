import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Cta() {
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <div className="aurora relative overflow-hidden rounded-3xl border bg-card px-6 py-14 text-center sm:px-12 sm:py-20">
          <div className="grid-pattern pointer-events-none absolute inset-0 [mask-image:radial-gradient(60%_70%_at_50%_50%,black,transparent)]" />
          <div className="relative">
            <h2 className="mx-auto max-w-2xl text-balance text-3xl font-bold tracking-tight sm:text-4xl">
              Ready to make your documents feel effortless?
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-muted-foreground">
              Pick a tool, drop your file, and download the result — it really
              is that fast.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/#tools"
                className={cn(buttonVariants({ variant: "gradient", size: "lg" }))}
              >
                Browse all tools
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/merge-pdf"
                className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
              >
                Try Merge PDF
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
