import Link from "next/link";
import { SITE_NAME, type Lang } from "@/lib/constants";
import { breadcrumbs, structuredData } from "@/lib/seo";

export default function StorefrontBreadcrumbs({ lang, trail }: {
  lang: Lang;
  trail: { name: string; path: string }[];
}) {
  const items = [{ name: SITE_NAME, path: "" }, ...trail];
  return (
    <nav aria-label={lang === "ur" ? "صفحے کا راستہ" : "Breadcrumbs"} className="mb-5 text-sm text-cinnamon/75">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map(({ name, path }, index) => (
          <li key={path} className="flex items-center gap-2">
            {index > 0 && <span aria-hidden="true">/</span>}
            {index === items.length - 1
              ? <span aria-current="page">{name}</span>
              : <Link className="underline underline-offset-2" href={"/" + lang + path}>{name}</Link>}
          </li>
        ))}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData(breadcrumbs(lang, ...trail)) }} />
    </nav>
  );
}
