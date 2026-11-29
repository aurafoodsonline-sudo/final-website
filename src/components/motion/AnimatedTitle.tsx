import type { Lang } from "@/lib/constants";

type Props = {
  text: string;
  lang: Lang;
  tag?: "h1" | "h2" | "h3" | "p" | "span";
  className?: string;
  align?: "center" | "start";
};

export default function AnimatedTitle({ text, lang, tag: Tag = "h2", className = "", align = "center" }: Props) {
  const direction = lang === "ur" ? "rtl" : "ltr";
  return <Tag dir={direction} className={(align === "center" ? "text-center " : "text-start ") + className}>{text}</Tag>;
}
