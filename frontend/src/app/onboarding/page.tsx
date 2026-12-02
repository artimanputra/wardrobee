"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import OnboardingShell from "@/components/onboarding/OnboardingShell";
import { BackButton, NextButton } from "@/components/onboarding/Controls";
import {
  ColoursStep,
  FitStep,
  OccasionsStep,
  StyleStep,
  WelcomeStep,
  type Answers,
} from "@/components/onboarding/Steps";
import { api, ApiError } from "@/lib/api";

const emptyAnswers: Answers = {
  styles: [],
  colours: [],
  occasions: [],
  top_size: null,
  bottom_size: null,
  shoe_size: null,
  height_cm: null,
  fit: null,
};

const copy = [
  { title: "Let’s make this yours.", subtitle: "A few thoughtful details will help us style your wardrobe around your real life." },
  { title: "What feels like you?", subtitle: "Choose a few styles you love. There’s no single way to be you." },
  { title: "Your colours, your mood.", subtitle: "Pick the shades you naturally reach for. You can always change these later." },
  { title: "A fit that feels right.", subtitle: "These details are optional. Add only what you’re comfortable sharing." },
  { title: "What are you dressing for?", subtitle: "Choose your everyday moments. We’ll keep them in mind when suggesting outfits." },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [firstName, setFirstName] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Answers>(emptyAnswers);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.me(), api.getPreferences()])
      .then(([user, prefs]) => {
        // Already onboarded: nothing to do here.
        if (prefs.completed_at) return router.replace("/dashboard");
        setFirstName(user.full_name.split(" ")[0]);
        setAnswers({
          styles: prefs.styles,
          colours: prefs.colours,
          occasions: prefs.occasions,
          top_size: prefs.top_size,
          bottom_size: prefs.bottom_size,
          shoe_size: prefs.shoe_size,
          height_cm: prefs.height_cm,
          fit: prefs.fit,
        });
      })
      .catch((err) => {
        if (err instanceof ApiError && err.status === 401) router.replace("/login");
        else setError(err instanceof Error ? err.message : "Something went wrong.");
      });
  }, [router]);

  const update = (patch: Partial<Answers>) => setAnswers((a) => ({ ...a, ...patch }));

  const last = step === copy.length - 1;

  // Save after each step so leaving halfway keeps progress.
  const next = async () => {
    setSaving(true);
    setError(null);
    try {
      if (step > 0) await api.savePreferences({ ...answers, complete: last });
      if (last) router.push("/dashboard");
      else {
        setStep((s) => s + 1);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  if (!firstName && !error) {
    return <main className="grid min-h-screen place-items-center text-sm text-muted">Getting things ready…</main>;
  }

  const { title, subtitle } = copy[step];
  const footer = (
    <>
      {/* No skip on step 1: the dashboard opens only after onboarding is complete. */}
      {step === 0 ? <span /> : <BackButton onClick={() => setStep((s) => s - 1)} />}
      <div className="flex items-center gap-4">
        {step === 3 && (
          <button
            type="button"
            onClick={() => {
              update({ top_size: null, bottom_size: null, shoe_size: null, height_cm: null, fit: null });
              setStep(4);
            }}
            className="text-xs text-muted transition-colors hover:text-ink"
          >
            Skip this step
          </button>
        )}
        <NextButton onClick={next} loading={saving}>
          {step === 0 ? "Let’s Get Started" : last ? "Make It Mine" : "Continue"}
        </NextButton>
      </div>
    </>
  );

  return (
    <OnboardingShell
      step={step}
      title={title}
      subtitle={step === 0 && firstName ? `Welcome, ${firstName}. ${subtitle}` : subtitle}
      footer={footer}
    >
      {error && (
        <p role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-600">
          {error}
        </p>
      )}
      {step === 0 && <WelcomeStep />}
      {step === 1 && <StyleStep answers={answers} update={update} />}
      {step === 2 && <ColoursStep answers={answers} update={update} />}
      {step === 3 && <FitStep answers={answers} update={update} />}
      {step === 4 && <OccasionsStep answers={answers} update={update} />}
    </OnboardingShell>
  );
}
