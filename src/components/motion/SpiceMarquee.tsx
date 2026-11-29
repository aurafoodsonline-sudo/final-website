import type { Lang } from "@/lib/constants";

export default function SpiceMarquee({ names, lang }: { names: string[]; lang: Lang }) {
  if (!names.length) return null;
  const ur = lang === "ur";
  return (
    <div className="border-y border-cinnamon/10 bg-cinnamon px-4 py-3 text-center text-turmeric md:py-5" aria-hidden="true">
      <p className={ur ? "font-urheritage text-lg leading-loose" : "font-script text-2xl md:text-3xl"}>
        {names.slice(0, 8).join("  ✦  ")}
      </p>
    </div>
  );
}
