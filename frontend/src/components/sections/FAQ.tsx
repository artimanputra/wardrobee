import FAQAccordion, { type FAQItem } from "../FAQAccordion";

const faqs: FAQItem[] = [
  {
    question: "Is my wardrobe private?",
    answer: "Yes. Your wardrobe and saved outfits belong to your personal account and are only visible to you.",
  },
  {
    question: "Do I need to buy anything new?",
    answer: "Not at all. Outfit ideas use the pieces you upload, not products from a shop.",
  },
  {
    question: "What should I upload first?",
    answer: "Start with a favourite top, a bottom, and a pair of shoes. Add bags and accessories as you go.",
  },
];

export default function FAQ() {
  return (
    <section aria-labelledby="faq-heading" className="bg-ivory py-20 lg:py-24">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:px-8">
        <div>
          <h2 id="faq-heading" className="max-w-xs font-serif text-3xl leading-snug text-ink sm:text-[2.1rem]">
            A few things you might be wondering.
          </h2>
          <p className="mt-5 max-w-xs text-xs leading-relaxed text-muted">
            A wardrobe that feels effortless starts with a little clarity.
          </p>
        </div>
        <FAQAccordion items={faqs} />
      </div>
    </section>
  );
}
