import type { TermsSection } from "@/lib/terms";

/** Renders the terms/privacy sections parsed from terms.txt. */
export function TermsSections({ sections }: { sections: TermsSection[] }) {
  return (
    <div className="flex flex-col gap-5">
      {sections.map((section) => (
        <section key={section.title} className="flex flex-col gap-1.5">
          <h2 className="text-body-lg font-extrabold text-ink-900">{section.title}</h2>
          <p className="text-body-sm leading-5.5 font-medium text-ink-600 whitespace-pre-line">
            {section.body}
          </p>
        </section>
      ))}
    </div>
  );
}
