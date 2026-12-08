export interface ProOverviewFaqItem {
  question: string;
  answer: string;
}

export interface ProOverviewCompatibility {
  packages: string;
  tailwind: string;
  fontsAndAliases: string;
  frameworks: string;
}

export interface ProOverviewSectionProps {
  kicker: string;
  title: string;
  description: string;
  compatibility: ProOverviewCompatibility;
  faqs: ProOverviewFaqItem[];
  schemaJsonLd?: Record<string, unknown>;
}

const ProOverviewSection = ({
  kicker,
  title,
  description,
  compatibility,
  faqs,
  schemaJsonLd,
}: ProOverviewSectionProps) => {
  return (
    <article className="px-4 sm:px-6 md:px-8 pb-6">
      {schemaJsonLd && (
        <script type="application/ld+json">{JSON.stringify(schemaJsonLd)}</script>
      )}

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        {/* Intro Editorial Header */}
        <section className="p-6 sm:p-8 space-y-2.5">
          <p className="text-[10px] font-mono uppercase tracking-widest text-primary">
            {kicker}
          </p>
          <h2 className="text-xl font-bold text-white tracking-tight">
            {title}
          </h2>
          <p className="text-sm text-[#B5B5BD] leading-relaxed max-w-3xl">
            {description}
          </p>
        </section>

        {/* Inset Horizontal Rule (never touches outer edges) */}
        <div className="mx-6 sm:mx-8 border-t border-border" />

        {/* Unboxed Setup & Compatibility Specification */}
        <section className="p-6 sm:p-8 space-y-4">
          <div className="space-y-1">
            <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">
              Integration &amp; Environment
            </p>
            <h3 className="text-base font-semibold text-white tracking-tight">
              Setup &amp; Compatibility
            </h3>
          </div>

          <dl className="divide-y divide-border/60 text-sm">
            <div className="py-3 first:pt-0 grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-1 sm:gap-4">
              <dt className="text-xs font-mono uppercase tracking-wider text-zinc-400 pt-0.5">
                Packages
              </dt>
              <dd className="text-[#B5B5BD] leading-relaxed">{compatibility.packages}</dd>
            </div>
            <div className="py-3 grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-1 sm:gap-4">
              <dt className="text-xs font-mono uppercase tracking-wider text-zinc-400 pt-0.5">
                Tailwind CSS
              </dt>
              <dd className="text-[#B5B5BD] leading-relaxed">{compatibility.tailwind}</dd>
            </div>
            <div className="py-3 grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-1 sm:gap-4">
              <dt className="text-xs font-mono uppercase tracking-wider text-zinc-400 pt-0.5">
                Fonts &amp; Imports
              </dt>
              <dd className="text-[#B5B5BD] leading-relaxed">{compatibility.fontsAndAliases}</dd>
            </div>
            <div className="py-3 last:pb-0 grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-1 sm:gap-4">
              <dt className="text-xs font-mono uppercase tracking-wider text-zinc-400 pt-0.5">
                React &amp; Vue
              </dt>
              <dd className="text-[#B5B5BD] leading-relaxed">{compatibility.frameworks}</dd>
            </div>
          </dl>
        </section>

        {/* Inset Horizontal Rule (never touches outer edges) */}
        <div className="mx-6 sm:mx-8 border-t border-border" />

        {/* Unboxed Editorial FAQ List */}
        <section className="p-6 sm:p-8 space-y-4">
          <div className="space-y-1">
            <p className="text-[10px] font-mono uppercase tracking-widest text-zinc-400">
              Questions &amp; Answers
            </p>
            <h3 className="text-base font-semibold text-white tracking-tight">
              Frequently Asked Questions
            </h3>
          </div>

          <div className="divide-y divide-border/60">
            {faqs.map((item) => (
              <div key={item.question} className="py-4 first:pt-1 last:pb-0 space-y-1.5">
                <h4 className="text-sm font-semibold text-white leading-snug">
                  {item.question}
                </h4>
                <p className="text-sm text-[#B5B5BD] leading-relaxed max-w-3xl">
                  {item.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </article>
  );
};

export default ProOverviewSection;
