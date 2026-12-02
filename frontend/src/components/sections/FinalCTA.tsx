import { ArrowRight } from "lucide-react";
import Button from "../ui/Button";

export default function FinalCTA() {
  return (
    <section aria-labelledby="cta-heading" className="bg-blush py-20 text-center lg:py-24">
      <div className="mx-auto max-w-2xl px-4">
        <h2 id="cta-heading" className="font-serif text-4xl text-ink sm:text-[2.6rem]">
          Wear more. Worry less.
        </h2>
        <p className="mt-4 text-sm text-muted">Your next favourite outfit is already waiting in your wardrobe.</p>
        <Button href="/signup" size="sm" className="mt-8">
          <ArrowRight className="h-3.5 w-3.5" aria-hidden /> Build My Wardrobe
        </Button>
      </div>
    </section>
  );
}
