import { Hero } from "@/components/landing/hero";
import { ToolsGrid } from "@/components/landing/tools-grid";
import { Features } from "@/components/landing/features";
import { Cta } from "@/components/landing/cta";

export default function Home() {
  return (
    <main>
      <Hero />
      <ToolsGrid />
      <Features />
      <Cta />
    </main>
  );
}
