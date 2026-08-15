import { WaveLoader } from "@/components/ui/wave-loader";

export default function Loading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <WaveLoader label="Loading…" />
    </div>
  );
}
