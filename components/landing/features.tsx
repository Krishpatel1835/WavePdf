import { MousePointerClick, FilePlus2, Download, Lock, Trash2, UserX } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";

const steps = [
  {
    icon: MousePointerClick,
    title: "Pick a tool",
    text: "Choose from seven purpose-built PDF and Office tools.",
  },
  {
    icon: FilePlus2,
    title: "Add your files",
    text: "Drag & drop or browse — batch upload is fully supported.",
  },
  {
    icon: Download,
    title: "Download instantly",
    text: "Processing is fast. Grab your result and go.",
  },
];

const trust = [
  {
    icon: Lock,
    title: "Private by design",
    text: "Merge, split, and image-to-PDF tools run entirely in your browser. Your files never touch a server.",
  },
  {
    icon: Trash2,
    title: "Auto-deleted",
    text: "Files sent to our servers for Office conversion are permanently wiped within 30 minutes.",
  },
  {
    icon: UserX,
    title: "No account, no watermarks",
    text: "No sign-ups, no limits, no branding stamped on your documents.",
  },
];

export function Features() {
  return (
    <section id="how-it-works" className="scroll-mt-24 py-16 sm:py-24">
      <Container>
        <div className="flex flex-col items-center text-center">
          <Badge variant="brand">How it works</Badge>
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Done in three steps
          </h2>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {steps.map((s, i) => (
            <div
              key={s.title}
              className="relative rounded-2xl border bg-card p-6"
            >
              <span className="absolute right-5 top-4 text-4xl font-bold text-foreground/5">
                0{i + 1}
              </span>
              <span className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-wave-500 to-violet-600 text-white shadow-md">
                <s.icon className="size-5" />
              </span>
              <h3 className="mt-4 font-semibold">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {s.text}
              </p>
            </div>
          ))}
        </div>

        <div
          id="privacy"
          className="mt-16 grid scroll-mt-24 gap-6 rounded-3xl border bg-card/50 p-6 sm:grid-cols-3 sm:p-8"
        >
          {trust.map((t) => (
            <div key={t.title} className="flex gap-3.5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <t.icon className="size-5" />
              </span>
              <div>
                <h3 className="text-sm font-semibold">{t.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {t.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
