import type { Grade } from "@/lib/types";

const styles: Record<Grade, string> = {
  A: "border-ink bg-ink text-paper",
  B: "border-ink bg-ink/75 text-paper",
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
      ? "size-16 text-2xl"
      : size === "sm"
        ? "size-6 text-[10px]"
        : "size-8 text-xs";
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full border font-mono font-medium ${styles[grade]} ${sz}`}
      title={`Exit grade ${grade}`}
    >
      {grade}
    </span>
  );
}
