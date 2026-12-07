import type { Grade } from "@/lib/types";

const styles: Record<Grade, string> = {
  A: "border-safe/30 bg-safe/10 text-safe",
  B: "border-safe/25 bg-safe/5 text-safe",
  C: "border-amber/30 bg-amber/10 text-amber",
  D: "border-signal/25 bg-signal/5 text-signal",
  F: "border-signal/40 bg-signal/15 text-signal",
};

export function GradeChip({ grade, size = "md" }: { grade: Grade; size?: "sm" | "md" | "lg" }) {
  const sz =
    size === "lg"
      ? "size-12 text-2xl"
      : size === "sm"
        ? "size-6 text-[11px]"
        : "size-8 text-sm";
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full border font-mono font-semibold ${styles[grade]} ${sz}`}
      title={`Exit grade ${grade}`}
    >
      {grade}
    </span>
  );
}
