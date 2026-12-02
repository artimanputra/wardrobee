import TestimonialCard, { type TestimonialCardProps } from "../TestimonialCard";

const testimonials: TestimonialCardProps[] = [
  {
    quote: "I stopped saying I have nothing to wear. Turns out, I just needed to see it differently.",
    name: "Riya S.",
    role: "The everyday rediscoverer",
  },
  {
    quote: "My Monday mornings feel lighter. Every outfit is made from pieces I actually own.",
    name: "Meera K.",
    role: "The thoughtful planner",
  },
  {
    quote: "Finally, a private, beautiful space for my wardrobe. It feels like having a stylist who gets me.",
    name: "Sofia D.",
    role: "The intentional dresser",
  },
];

export default function Testimonials() {
  return (
    <section aria-labelledby="testimonials-heading" className="bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h2 id="testimonials-heading" className="text-center font-serif text-3xl text-ink sm:text-[2.1rem]">
          A little love for getting dressed.
        </h2>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {testimonials.map((t) => (
            <TestimonialCard key={t.name} {...t} />
          ))}
        </div>
      </div>
    </section>
  );
}
