import type { Grade } from "@/lib/types";

const styles: Record<Grade, string> = {
  A: "border-ink bg-ink text-paper",
  B: "border-ink bg-ink/70 text-paper",
  C: "border-ink bg-transparent text-ink",
  D: "border-muted bg-transparent text-muted",
  F: "border-ink bg-paper text-ink",
};

export function GradeChip({
  grade,
  size = "md",
}: {
  grade: Grade;
  size?: "sm" | "md" | "lg";
}) {
  const sz =
    size === "lg"
      ? "size-16 text-3xl"
      : size === "sm"
        ? "size-6 text-[10px]"
        : "size-8 text-xs";
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center border font-mono font-semibold ${styles[grade]} ${sz}`}
      title={`Exit grade ${grade}`}
    >
      {grade}
    </span>
  );
}
