import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/accordion";
import { SEO_META } from "../content/seo/meta";

/**
 * Visible FAQ for a tool page, rendered from the same SEO_META.faqs array that
 * powers the FAQPage JSON-LD, so structured data and visible content match.
 */
export function ToolFaqSection({ slug }: { slug: string }) {
  const faqs = SEO_META[slug]?.faqs ?? [];
  if (faqs.length === 0) return null;

  return (
    <section className="max-w-3xl mx-auto w-full px-margin-mobile md:px-margin-desktop py-xl">
      <div className="text-center mb-lg">
        <h2 className="font-headline-lg text-headline-lg text-navy font-bold mb-xs">
          Frequently asked questions
        </h2>
      </div>
      <Accordion type="single" collapsible className="w-full space-y-3">
        {faqs.map((faq, i) => (
          <AccordionItem
            key={faq.q}
            value={`tool-faq-${i}`}
            className="bg-white border border-outline-variant/20 rounded-xl px-4 shadow-soft"
          >
            <AccordionTrigger className="text-left font-label-md text-label-md font-semibold text-navy hover:text-coral hover:no-underline py-4">
              {faq.q}
            </AccordionTrigger>
            <AccordionContent className="font-body-md text-body-md text-slate-gray leading-relaxed pb-4">
              {faq.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
