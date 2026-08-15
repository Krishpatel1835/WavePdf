import Link from "next/link";
import { Logo } from "@/components/logo";
import { Container } from "@/components/ui/container";
import { categories, toolsByCategory } from "@/lib/tools";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t bg-card/40">
      <Container className="py-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Fast, private PDF tools. Convert, merge, split, and organize
              documents in seconds — no account, no watermarks.
            </p>
          </div>

          {categories.map((cat) => (
            <div key={cat}>
              <h3 className="text-sm font-semibold">{cat}</h3>
              <ul className="mt-4 space-y-2.5">
                {toolsByCategory(cat).map((tool) => (
                  <li key={tool.id}>
                    <Link
                      href={`/${tool.id}`}
                      className="text-sm text-muted-foreground transition-colors hover:text-wave-600 dark:hover:text-wave-400"
                    >
                      {tool.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} WavePDF. All rights reserved.</p>
          <p className="flex items-center gap-4">
            <span>Made for fast document workflows</span>
            <span aria-hidden>·</span>
            <span>Files auto-delete after processing</span>
          </p>
        </div>
      </Container>
    </footer>
  );
}
