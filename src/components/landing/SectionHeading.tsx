import { HighlightMark, MotionReveal } from "@/components/ui/MotionReveal";

type MarkerTone = "yellow" | "blue" | "violet";

type SectionHeadingProps = {
  title: string;
  highlight?: string;
  tone?: MarkerTone;
  id?: string;
};

export function SectionHeading({ title, highlight, tone = "yellow", id }: SectionHeadingProps) {
  const index = highlight ? title.indexOf(highlight) : -1;
  const marked = index >= 0 && highlight ? highlight : title;
  const before = index >= 0 ? title.slice(0, index) : "";
  const after = index >= 0 && highlight ? title.slice(index + highlight.length) : "";

  return (
    <h2
      id={id}
      className="mx-auto w-full max-w-6xl text-center font-[family-name:var(--font-hand)] text-[clamp(2.5rem,5.2vw,4.625rem)] font-bold leading-[0.98] tracking-[-0.015em] text-[var(--color-text)] [text-wrap:balance]"
    >
      <MotionReveal as="span" variant="mask" className="inline-block">
        {before}
        <HighlightMark tone={tone} delay={0.45} className="px-2">
          {marked}
        </HighlightMark>
        {after}
      </MotionReveal>
    </h2>
  );
}
