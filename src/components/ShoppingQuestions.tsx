export default function ShoppingQuestions({ entries }: {
  entries: { id: number; question: string; answer: string }[];
}) {
  return (
    <div className="space-y-3">
      {entries.map(({ id, question, answer }) => (
        <details key={id} className="storefront-disclosure group rounded-xl border border-cinnamon/15 bg-white open:border-chili/35">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-4 py-3 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-chili [&::-webkit-details-marker]:hidden">
            {question}
            <span aria-hidden="true" className="shrink-0 text-xl leading-none text-chili motion-safe:transition-transform group-open:rotate-45">+</span>
          </summary>
          <p className="storefront-disclosure-answer whitespace-pre-line px-4 pb-4 text-sm leading-relaxed text-cinnamon/80">{answer}</p>
        </details>
      ))}
    </div>
  );
}
